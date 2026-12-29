# Modelo de dados (Supabase / Postgres)

Migrações a aplicar por esta ordem em `supabase/migrations/`. Tudo com RLS ativo; nenhuma tabela é lida pelo browser sem política.

## 0001\_core.sql — extensões, esquemas, enums

```sql
create extension if not exists btree_gist;
create extension if not exists pg_cron;
create extension if not exists pg_net;
create extension if not exists pgcrypto;

create schema if not exists core;
create schema if not exists b2b;
create schema if not exists rfq;
create schema if not exists mart;

create type core.vehicle_status as enum ('disponivel','reservada','alugada','devolvida','em_limpeza','manutencao','vendida');
create type core.booking_status as enum ('rascunho','pendente_pagamento','pendente_aprovacao','confirmada','em_curso','concluida','cancelada','no_show');
create type core.vehicle_segment as enum ('ligeiro','comercial');
create type core.pickup_kind as enum ('balcao','morada','quiosque');
create type core.payment_mode as enum ('online_total','online_50','balcao_total');
create type core.payment_kind as enum ('pagamento','caucao','saldo_balcao','reembolso','prolongamento');
create type core.payment_status as enum ('pendente','autorizado','capturado','falhado','reembolsado','cancelado');
create type core.contract_status as enum ('gerado','enviado','assinado','anulado');
create type core.contract_kind as enum ('novo','adenda_prolongamento','com_condutor','longa_duracao');
create type core.kyc_status as enum ('pendente','validado','recusado');
create type core.user_role as enum ('cliente','gerente','balcao','operacoes','financeiro','empresa_gestor','empresa_condutor','seguradora','oficina','motorista');
create type core.channel as enum ('site','whatsapp','email','telefone','balcao','ota','api','b2b');
create type core.origin as enum ('manual','pricing_engine','import','ai');
```

## 0002\_core\_tables.sql — entidades principais

```sql
create table core.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  lat double precision not null, lng double precision not null,
  counter_hours jsonb not null,          -- {"mon":["09:00","19:00"],...}
  kiosk_24h boolean not null default true,
  delivery_radius_km numeric(5,1) not null default 10,
  delivery_fee_per_km numeric(6,2) not null default 1.00,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table core.profiles (                -- 1:1 com auth.users
  id uuid primary key references auth.users(id) on delete cascade,
  role core.user_role not null default 'cliente',
  location_id uuid references core.locations(id),
  company_id uuid,                          -- fk adicionada em 0005_b2b
  full_name text, phone text,
  created_at timestamptz not null default now()
);

create table core.vehicle_categories (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,                -- ex. L-B, C-VAN
  name text not null,
  segment core.vehicle_segment not null,
  seats int not null, doors int, transmission text not null, fuel text not null,
  min_age int not null default 18,
  base_excess numeric(8,2) not null,        -- franquia base
  deposit numeric(8,2) not null,            -- caução
  luggage text,                             -- texto de bagagem/carga para o site
  features text[] not null default '{}',    -- destaques mostrados no site
  image_key text,                           -- imagem representativa (src/assets ou Storage 'fleet')
  sort_order int not null default 100,
  active boolean not null default true
);

create table core.vehicles (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references core.locations(id),
  category_id uuid not null references core.vehicle_categories(id),
  plate text unique not null,
  make text not null, model text not null, year int not null,
  km int not null default 0, fuel_level numeric(3,2),
  status core.vehicle_status not null default 'disponivel',
  photos text[] not null default '{}',
  telematics_device_id text,
  next_service_km int, next_service_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table core.rates (
  id uuid primary key default gen_random_uuid(),
  location_id uuid references core.locations(id),       -- null = todas
  category_id uuid not null references core.vehicle_categories(id),
  season text not null default 'base',                   -- base | alta | epoca_especial
  valid_from date not null, valid_to date not null,
  min_days int not null default 2, max_days int,         -- escalões 2-6, 7-29, 30+
  price_per_day numeric(8,2) not null,
  price_per_month numeric(8,2),
  km_included_per_day int,                               -- null = ilimitados
  price_per_extra_km numeric(5,2),
  origin core.origin not null default 'manual',
  model_version text, confidence numeric(3,2),
  created_by uuid references core.profiles(id),
  created_at timestamptz not null default now()
);
create index on core.rates (category_id, valid_from, valid_to);

create table core.coverage_packages (
  id uuid primary key default gen_random_uuid(),
  code text unique not null, name text not null, description text,
  price_per_day numeric(6,2) not null, excess numeric(8,2) not null,
  sort_order int not null default 100, active boolean not null default true
);

create table core.extras (
  id uuid primary key default gen_random_uuid(),
  code text unique not null, name text not null, description text,
  price_per_day numeric(6,2), price_flat numeric(6,2), max_qty int not null default 1,
  recommended_for jsonb, active boolean not null default true
);

create table core.customers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references core.profiles(id),
  email text not null, phone text, full_name text not null,
  birth_date date, nif text, id_doc_number text, id_doc_expiry date,
  licence_number text, licence_issue_date date, licence_country text default 'PT',
  address jsonb, billing_address jsonb,
  kyc_status core.kyc_status not null default 'pendente',
  points_balance int not null default 0,
  consents jsonb not null default '{}',                  -- {"marketing":true,"ts":"..."}
  quickpass boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index on core.customers (lower(email));

create table core.bookings (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null default upper(substr(encode(gen_random_bytes(4),'hex'),1,8)),
  location_id uuid not null references core.locations(id),
  customer_id uuid references core.customers(id),
  company_id uuid,
  category_id uuid not null references core.vehicle_categories(id),
  vehicle_id uuid references core.vehicles(id),
  pickup_kind core.pickup_kind not null, pickup_address jsonb,
  return_kind core.pickup_kind not null, return_address jsonb,
  period tstzrange not null,                               -- [levantamento, devolução)
  driver_age int not null, licence_years int not null,
  segment core.vehicle_segment not null,
  coverage_id uuid references core.coverage_packages(id),
  payment_mode core.payment_mode,
  channel core.channel not null default 'site',
  status core.booking_status not null default 'rascunho',
  subtotal numeric(10,2), discounts numeric(10,2) default 0, points_used int default 0,
  total numeric(10,2), deposit numeric(10,2),
  no_show_risk numeric(3,2), ai_notes jsonb,
  resume_token uuid default gen_random_uuid(), resume_expires_at timestamptz,
  cancelled_at timestamptz, cancel_fee numeric(10,2),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint period_min_2_days check (upper(period) - lower(period) >= interval '2 days'),
  constraint driver_min_age check (driver_age >= 18 and licence_years >= 2)
);
-- Período com buffer de limpeza (3 h antes e depois); IMMUTABLE para poder entrar na constraint de exclusão
create or replace function core.buffered_period(p tstzrange) returns tstzrange
  language sql immutable parallel safe as
  $$ select tstzrange(lower(p) - interval '3 hours', upper(p) + interval '3 hours', '[)') $$;

-- Uma viatura nunca tem dois alugueres sobrepostos (com buffer de 3 h): exclusão por gist
alter table core.bookings add constraint no_overlap
  exclude using gist (vehicle_id with =, core.buffered_period(period) with &&)
  where (vehicle_id is not null and status in ('confirmada','em_curso'));
create index on core.bookings using gist (period);
create index on core.bookings (status, location_id);

create table core.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references core.bookings(id) on delete cascade,
  kind text not null,                 -- diaria | cobertura | extra | suplemento_jovem | entrega | desconto | pontos
  ref_id uuid, description text not null, qty int not null default 1,
  unit_price numeric(10,2) not null, total numeric(10,2) not null,
  recommended boolean not null default false
);

create table core.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references core.bookings(id),
  kind core.payment_kind not null, status core.payment_status not null default 'pendente',
  amount numeric(10,2) not null, currency text not null default 'EUR',
  provider text not null default 'stripe', provider_ref text unique,   -- payment_intent id
  method text, invoice_id uuid,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table core.contracts (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references core.bookings(id),
  kind core.contract_kind not null default 'novo',
  status core.contract_status not null default 'gerado',
  template_version text not null,
  pdf_path text not null, signed_pdf_path text,
  provider text, provider_ref text, sent_at timestamptz, signed_at timestamptz,
  created_at timestamptz not null default now()
);

create table core.inspections (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references core.bookings(id),
  vehicle_id uuid not null references core.vehicles(id),
  kind text not null check (kind in ('checkin','checkout')),
  km int not null, fuel_level numeric(3,2) not null,
  photos jsonb not null,              -- [{"angle":"frente","path":"...","ts":"..."}]
  done_by uuid references core.profiles(id), done_at timestamptz not null default now()
);

create table core.damages (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references core.inspections(id),
  zone text not null, description text, severity text,
  detected_by core.origin not null default 'manual', confidence numeric(3,2),
  cost numeric(10,2), charged boolean not null default false, reviewed_by uuid,
  created_at timestamptz not null default now()
);

create table core.maintenance_orders (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references core.vehicles(id),
  kind text not null, workshop text, status text not null default 'planeada',
  planned_at date, started_at timestamptz, finished_at timestamptz,
  km_at int, cost numeric(10,2), origin core.origin not null default 'manual', notes text
);

create table core.telematics_events (
  id bigserial, vehicle_id uuid not null references core.vehicles(id),
  device_id text not null, ts timestamptz not null,
  km int, fuel_level numeric(3,2), lat double precision, lng double precision,
  speed numeric(5,1), dtc text[], harsh_events int,
  primary key (id, ts)
) partition by range (ts);

create table core.points_ledger (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references core.customers(id),
  booking_id uuid references core.bookings(id),
  kind text not null check (kind in ('ganho','resgate','avaliacao','expiracao','ajuste')),
  points int not null, expires_at timestamptz, created_at timestamptz not null default now()
);

create table core.message_templates (
  code text primary key, channel core.channel not null, lang text not null default 'pt-PT',
  subject text, body text not null, provider_template_id text, active boolean not null default true
);

create table core.conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references core.customers(id), booking_id uuid references core.bookings(id),
  channel core.channel not null, external_id text, status text not null default 'aberta',
  assigned_to uuid references core.profiles(id), sentiment numeric(3,2), topics text[],
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table core.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references core.conversations(id) on delete cascade,
  direction text not null check (direction in ('in','out')),
  automated boolean not null default false, template_code text references core.message_templates(code),
  body text, media jsonb, provider_ref text, status text,
  response_seconds int, created_at timestamptz not null default now()
);

create table core.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references core.bookings(id), customer_id uuid references core.customers(id),
  platform text not null, rating int check (rating between 1 and 5), body text,
  sentiment numeric(3,2), topics text[], created_at timestamptz not null default now()
);

create table core.fines_tolls_claims (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('multa','portagem','sinistro')),
  plate text not null, occurred_at timestamptz not null, amount numeric(10,2),
  booking_id uuid references core.bookings(id), customer_id uuid references core.customers(id),
  source_doc_path text, status text not null default 'recebido', charged_payment_id uuid,
  created_at timestamptz not null default now()
);

create table core.deliveries (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references core.bookings(id),
  kind text not null check (kind in ('entrega','recolha')),
  address jsonb not null, scheduled_at timestamptz not null,
  driver_id uuid references core.profiles(id), route_order int, status text not null default 'planeada',
  done_at timestamptz
);

create table core.driver_services (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references core.bookings(id),
  kind text not null check (kind in ('transfer','evento','longa_duracao','mudanca_rapida')),
  driver_id uuid references core.profiles(id),
  origin jsonb, destination jsonb, period tstzrange not null,
  pricing_basis text not null check (pricing_basis in ('hora','km','dia')),
  quote numeric(10,2), status text not null default 'pedido',
  constraint driver_no_overlap exclude using gist (driver_id with =, period with &&) where (driver_id is not null and status in ('confirmado','em_curso'))
);

create table core.feature_flags (
  key text primary key, enabled boolean not null default false,
  scope jsonb not null default '{}', updated_at timestamptz not null default now()
);

create table core.ai_runs (
  id uuid primary key default gen_random_uuid(),
  service text not null, model_version text not null, input_ref text,
  output jsonb, confidence numeric(3,2), cost_eur numeric(8,4), duration_ms int,
  created_at timestamptz not null default now()
);

create table core.audit_logs (
  id bigserial primary key,
  actor uuid, actor_role core.user_role, action text not null,
  table_name text not null, record_id text, before jsonb, after jsonb, ip inet,
  created_at timestamptz not null default now()
);
```

## 0003\_core\_functions.sql — funções de negócio e triggers

```sql
-- Helpers de autorização
-- security definer: lêem core.profiles sem passar pela RLS (evita recursão nas políticas)
create or replace function core.user_role() returns core.user_role
  language sql stable security definer set search_path = core, public as
  $$ select role from core.profiles where id = auth.uid() $$;
create or replace function core.current_location() returns uuid
  language sql stable security definer set search_path = core, public as
  $$ select location_id from core.profiles where id = auth.uid() $$;
create or replace function core.is_staff() returns boolean language sql stable as
  $$ select core.user_role() in ('gerente','balcao','operacoes','financeiro') $$;
revoke all on function core.user_role(), core.current_location() from public;
grant execute on function core.user_role(), core.current_location(), core.is_staff() to anon, authenticated, service_role;

-- Disponibilidade por categoria num período (com buffer de limpeza)
create or replace function core.available_categories(p_location uuid, p_period tstzrange, p_segment core.vehicle_segment)
returns table (category_id uuid, available_count int) language sql stable security definer as $$
  select v.category_id, count(*)::int
  from core.vehicles v join core.vehicle_categories c on c.id = v.category_id
  where v.location_id = p_location and c.segment = p_segment and v.status not in ('manutencao','vendida')
    and not exists (
      select 1 from core.bookings b
      where b.vehicle_id = v.id and b.status in ('confirmada','em_curso')
        and core.buffered_period(b.period) && p_period)
    and not exists (select 1 from core.maintenance_orders m where m.vehicle_id = v.id and m.status in ('planeada','em_curso')
        and tstzrange(m.planned_at::timestamptz, coalesce(m.finished_at, m.planned_at::timestamptz + interval '2 days')) && p_period)
  group by v.category_id;
$$;

-- Tarifa aplicável (escalão por duração, época, local)
create or replace function core.applicable_rate(p_category uuid, p_location uuid, p_start date, p_days int)
returns core.rates language sql stable as $$
  select * from core.rates r
  where r.category_id = p_category and (r.location_id = p_location or r.location_id is null)
    and p_start between r.valid_from and r.valid_to
    and p_days >= r.min_days and (r.max_days is null or p_days <= r.max_days)
  order by r.location_id nulls last, r.created_at desc limit 1;
$$;

-- Atribuição automática de viatura na confirmação
create or replace function core.assign_vehicle(p_booking uuid) returns uuid language plpgsql security definer as $$
declare v uuid; b core.bookings;
begin
  select * into b from core.bookings where id = p_booking;
  select ve.id into v from core.vehicles ve
  where ve.category_id = b.category_id and ve.location_id = b.location_id and ve.status not in ('manutencao','vendida')
    and not exists (select 1 from core.bookings x where x.vehicle_id = ve.id and x.status in ('confirmada','em_curso')
       and core.buffered_period(x.period) && b.period)
  order by ve.km asc limit 1;
  if v is null then raise exception 'sem_viatura_disponivel'; end if;
  update core.bookings set vehicle_id = v, updated_at = now() where id = p_booking;
  return v;
end $$;

-- Regra de cancelamento
create or replace function core.cancel_fee(p_booking uuid, p_at timestamptz default now())
returns numeric language sql stable as $$
  select case
    when lower(b.period) - b.created_at < interval '48 hours' then null                  -- não cancelável
    when lower(b.period) - p_at >= interval '48 hours' then 0
    else round(b.total * 0.5, 2) end
  from core.bookings b where b.id = p_booking;
$$;

-- Auditoria genérica
create or replace function core.audit() returns trigger language plpgsql security definer as $$
begin
  insert into core.audit_logs(actor, actor_role, action, table_name, record_id, before, after)
  values (auth.uid(), core.user_role(), tg_op, tg_table_name, coalesce(new.id::text, old.id::text), to_jsonb(old), to_jsonb(new));
  return coalesce(new, old);
end $$;
create trigger audit_bookings after insert or update or delete on core.bookings for each row execute function core.audit();
create trigger audit_rates after insert or update or delete on core.rates for each row execute function core.audit();
create trigger audit_vehicles after update on core.vehicles for each row execute function core.audit();
create trigger audit_damages after insert or update on core.damages for each row execute function core.audit();
create trigger audit_payments after insert or update on core.payments for each row execute function core.audit();
```

## 0004\_core\_rls.sql — políticas

```sql
alter table core.locations enable row level security;
alter table core.profiles enable row level security;
alter table core.vehicle_categories enable row level security;
alter table core.vehicles enable row level security;
alter table core.rates enable row level security;
alter table core.coverage_packages enable row level security;
alter table core.extras enable row level security;
alter table core.customers enable row level security;
alter table core.bookings enable row level security;
alter table core.booking_items enable row level security;
alter table core.payments enable row level security;
alter table core.contracts enable row level security;
alter table core.inspections enable row level security;
alter table core.damages enable row level security;
alter table core.maintenance_orders enable row level security;
alter table core.telematics_events enable row level security;
alter table core.points_ledger enable row level security;
alter table core.message_templates enable row level security;
alter table core.conversations enable row level security;
alter table core.messages enable row level security;
alter table core.reviews enable row level security;
alter table core.fines_tolls_claims enable row level security;
alter table core.deliveries enable row level security;
alter table core.driver_services enable row level security;
alter table core.feature_flags enable row level security;
alter table core.ai_runs enable row level security;
alter table core.audit_logs enable row level security;

-- Catálogo público (leitura anónima); escrita só staff
create policy public_read on core.locations for select using (active);
create policy public_read on core.vehicle_categories for select using (active);
create policy public_read on core.coverage_packages for select using (active);
create policy public_read on core.extras for select using (active);
create policy public_read on core.rates for select using (true);
create policy public_read_flags on core.feature_flags for select using (true);
create policy staff_all on core.vehicles for all using (core.is_staff()) with check (core.is_staff());
create policy staff_write_rates on core.rates for insert with check (core.user_role() in ('gerente','financeiro'));

-- Perfis: o próprio; staff lê todos
create policy own_profile on core.profiles for select using (id = auth.uid() or core.is_staff());
create policy own_profile_update on core.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from core.profiles where id = auth.uid()));

-- Clientes: o próprio; staff
create policy own_customer on core.customers for select using (profile_id = auth.uid() or core.is_staff());
create policy own_customer_update on core.customers for update using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- Reservas: cliente vê as suas; empresa vê as da empresa; staff vê as da sua estação (gerente/financeiro todas)
create policy booking_customer on core.bookings for select using (
  customer_id in (select id from core.customers where profile_id = auth.uid())
  or (company_id is not null and company_id = (select company_id from core.profiles where id = auth.uid()))
  or (core.is_staff() and (core.user_role() in ('gerente','financeiro') or location_id = core.current_location())));
create policy booking_staff_write on core.bookings for update using (core.is_staff() and core.user_role() <> 'financeiro');
-- Inserção e transições de estado só por Edge Functions (service role); o cliente nunca insere diretamente.

create policy items_follow_booking on core.booking_items for select using (exists (select 1 from core.bookings b where b.id = booking_id));
create policy payments_follow_booking on core.payments for select using (exists (select 1 from core.bookings b where b.id = booking_id));
create policy contracts_follow_booking on core.contracts for select using (exists (select 1 from core.bookings b where b.id = booking_id));
create policy points_own on core.points_ledger for select using (customer_id in (select id from core.customers where profile_id = auth.uid()) or core.is_staff());
create policy reviews_public on core.reviews for select using (true);

-- Operação: só staff
create policy staff_only on core.inspections for all using (core.is_staff()) with check (core.is_staff());
create policy staff_only on core.damages for all using (core.is_staff()) with check (core.is_staff());
create policy staff_only on core.maintenance_orders for all using (core.is_staff() or core.user_role() = 'oficina');
create policy staff_only on core.telematics_events for select using (core.is_staff());
create policy staff_only on core.conversations for all using (core.is_staff());
create policy staff_only on core.messages for all using (core.is_staff());
create policy staff_only on core.fines_tolls_claims for all using (core.is_staff());
create policy staff_only on core.deliveries for all using (core.is_staff() or driver_id = auth.uid());
create policy staff_only on core.driver_services for all using (core.is_staff() or driver_id = auth.uid());
create policy staff_only on core.message_templates for all using (core.is_staff());
create policy gerente_only on core.ai_runs for select using (core.user_role() = 'gerente');
create policy gerente_only on core.audit_logs for select using (core.user_role() in ('gerente','financeiro'));
create policy gerente_flags on core.feature_flags for update using (core.user_role() = 'gerente');
```

## 0005\_b2b.sql, 0006\_rfq.sql, 0007\_mart.sql — resumo

- **b2b**: `companies` (nif unique, name, credit\_limit, approval\_required, contract\_terms jsonb), `company_users` (profile\_id, company\_id, role), `approved_drivers`, `contract_rates` (company\_id, category\_id, price\_per\_day, valid\_from/to), `cost_centers`, `consolidated_invoices` (company\_id, month, pdf\_path, total, status), `api_keys` (company\_id, key\_hash, scopes text\[\], rate\_limit, last\_used\_at); `alter table core.profiles add foreign key (company_id) references b2b.companies(id)`. RLS: utilizador vê só a sua `company_id`; staff tudo.
- **rfq**: `quote_requests`, `quote_request_targets`, `quote_responses`, `quote_response_revisions`, `competitor_watch_snapshots`, `market_benchmarks` (segment, category, city, period, p25, median, p75, confidence); função `rfq.get_competitor_watch(request_id, supplier_id)` SECURITY DEFINER que devolve `{rank, n_competitors, price_band, delta_pct}` apenas se `n_competitors >= 3`, com rate-limit por `pg_net`/tabela de contadores e registo em `audit_logs`.
- **mart**: vistas materializadas `dim_date`, `dim_location`, `dim_category`, `dim_channel`, `fact_bookings` (uma linha por reserva: dias, total, ancillaries, canal, no-show, cancelada), `fact_fleet_days` (viatura × dia: estado, receita → ocupação e RevPAC), `fact_contacts` (conversa: canal, automatizada, tempo de 1.ª resposta, resolvida), `fact_maintenance` (ordem: downtime horas, lead time, custo), `fact_costs` (importação mensal: custo por rubrica, FSE, custo/km), `fact_finance` (mês: VBP, CI, VAB, margem por categoria), `fact_reviews`; `kpi_siga` (vista final com as 20 métricas da candidatura por mês); refresh por `pg_cron` de hora a hora (`select cron.schedule('mart_refresh','5 * * * *', $$refresh materialized view concurrently mart.fact_bookings; ...$$)`); leitura via role `bi_reader` só para o Power BI.

## 0008\_storage.sql — buckets e retenção

```sql
insert into storage.buckets (id, name, public) values
  ('fleet','fleet',true), ('documents','documents',false), ('contracts','contracts',false),
  ('inspections','inspections',false), ('invoices','invoices',false);
-- Políticas: fleet leitura pública; documents/contracts/invoices: dono (customer) ou staff; inspections: staff.
-- Retenção: job diário elimina objetos de 'documents' cujo contrato terminou há mais de 30 dias.
select cron.schedule('purge_documents','30 3 * * *', $$select core.purge_expired_documents()$$);
select cron.schedule('expire_points','0 4 * * *', $$select core.expire_points()$$);
select cron.schedule('expire_drafts','*/15 * * * *', $$update core.bookings set status='cancelada' where status='pendente_pagamento' and updated_at < now() - interval '30 minutes'$$);
select cron.schedule('mark_no_show','*/10 * * * *', $$update core.bookings set status='no_show' where status='confirmada' and lower(period) < now() - interval '2 hours' and not exists (select 1 from core.inspections i where i.booking_id=bookings.id and i.kind='checkin')$$);
```

## 0009_locations_agents.sql — balcões e agentes

Ver o ficheiro em `supabase/migrations/0009_locations_agents.sql`: `locations.status` (em_abertura/ativa/suspensa/encerrada) com trigger que deriva `active`, contactos e responsável; `core.agents` (kind, status, code, comissão) agregados a um balcão; `bookings.agent_id` validado por trigger (agente ativo e do mesmo balcão); reservas só em balcões ativos; vista `core.locations_overview`.

## Seed mínimo

Uma `location` (Santo Tirso, Rua José Dias da Costa 128, 4780-279, coordenadas a confirmar), 6 categorias (L-A citadino, L-B económico, L-C familiar, L-SUV, C-VAN pequena, C-VAN grande), 3 pacotes de cobertura (Básica 0 €, Média, Premium), 6 extras (GPS, cadeira criança, cadeira bebé, condutor adicional, km ilimitados, cadeado/porta-bicicletas), tarifas base por categoria e escalão, templates de mensagem (confirmação, lembrete, instruções, avaliação, assinatura, prolongamento) e a frota real importada de `supabase/seed/frota.csv` (a fornecer pela JCB).
