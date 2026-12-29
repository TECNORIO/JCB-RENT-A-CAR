-- 0009_locations_agents.sql — balcões com ciclo de vida (abertura pela administração) e agentes agregados a balcões

-- 1) Balcões: estado, data de abertura, contactos e responsável
create type core.location_status as enum ('em_abertura','ativa','suspensa','encerrada');
alter table core.locations
  add column status core.location_status not null default 'em_abertura',
  add column opened_at date,
  add column phone text,
  add column email text,
  add column manager_profile_id uuid references core.profiles(id),
  add column notes text;
-- `active` passa a ser derivado do estado: só balcões 'ativa' aparecem ao público e recebem reservas
update core.locations set status = 'ativa', opened_at = coalesce(opened_at, current_date) where active;
create or replace function core.sync_location_active() returns trigger language plpgsql as $$
begin
  new.active := (new.status = 'ativa');
  if new.status = 'ativa' and new.opened_at is null then new.opened_at := current_date; end if;
  return new;
end $$;
create trigger locations_sync_active before insert or update on core.locations
  for each row execute function core.sync_location_active();

-- Só o gerente abre, suspende ou encerra balcões; a abertura fica em audit_logs
create policy gerente_manage_locations on core.locations for all
  using (core.user_role() = 'gerente') with check (core.user_role() = 'gerente');
create trigger audit_locations after insert or update or delete on core.locations
  for each row execute function core.audit();

-- 2) Agentes: pessoas ou parceiros agregados a um balcão, que angariam reservas
create type core.agent_kind as enum ('comercial','parceiro','franchisado','motorista_agente');
create type core.agent_status as enum ('pendente','ativo','suspenso','cessado');
create table core.agents (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references core.locations(id),
  profile_id uuid unique references core.profiles(id),      -- opcional: agente com login
  kind core.agent_kind not null default 'comercial',
  status core.agent_status not null default 'pendente',
  code text unique not null,                                 -- código curto para atribuição (ex. ST-001)
  name text not null,
  company text, nif text, email text, phone text,
  commission_pct numeric(5,2) not null default 0 check (commission_pct between 0 and 100),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on core.agents (location_id, status);
alter table core.agents enable row level security;
create policy staff_read_agents on core.agents for select
  using (core.is_staff() or profile_id = auth.uid());
create policy manage_agents on core.agents for all
  using (core.user_role() in ('gerente','operacoes')) with check (core.user_role() in ('gerente','operacoes'));
create trigger audit_agents after insert or update or delete on core.agents
  for each row execute function core.audit();

-- Perfil de utilizador "agente" e atribuição de reservas a agentes
alter type core.user_role add value if not exists 'agente';
alter table core.bookings add column agent_id uuid references core.agents(id);
create index on core.bookings (agent_id);

-- Um agente só pode ser associado a reservas do seu balcão e enquanto estiver ativo
create or replace function core.check_booking_agent() returns trigger language plpgsql as $$
declare a core.agents;
begin
  if new.agent_id is null then return new; end if;
  select * into a from core.agents where id = new.agent_id;
  if a.status <> 'ativo' then raise exception 'agente_inativo'; end if;
  if a.location_id <> new.location_id then raise exception 'agente_de_outro_balcao'; end if;
  return new;
end $$;
create trigger bookings_check_agent before insert or update of agent_id, location_id on core.bookings
  for each row execute function core.check_booking_agent();

-- Reservas só em balcões ativos
create or replace function core.check_booking_location() returns trigger language plpgsql as $$
begin
  if new.status in ('pendente_pagamento','confirmada','em_curso')
     and not exists (select 1 from core.locations l where l.id = new.location_id and l.status = 'ativa') then
    raise exception 'balcao_inativo';
  end if;
  return new;
end $$;
create trigger bookings_check_location before insert or update of status, location_id on core.bookings
  for each row execute function core.check_booking_location();

-- Vista para o back-office: balcões com contagens
create or replace view core.locations_overview as
select l.id, l.name, l.status, l.opened_at, l.address, l.phone, l.email,
       (select count(*) from core.vehicles v where v.location_id = l.id and v.status <> 'vendida') as vehicles,
       (select count(*) from core.agents a where a.location_id = l.id and a.status = 'ativo') as agents,
       (select count(*) from core.bookings b where b.location_id = l.id and b.status in ('confirmada','em_curso')) as active_bookings
from core.locations l order by l.opened_at nulls last, l.name;
