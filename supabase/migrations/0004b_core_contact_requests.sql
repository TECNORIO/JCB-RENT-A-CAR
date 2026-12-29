-- 0002b_core_contact_requests.sql — pedidos dos formulários públicos (portado do drizzle)
create table core.contact_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  location_id uuid references core.locations(id),
  kind text not null check (kind in ('contacto','com_condutor','longa_duracao','sugestao','empresa')),
  name text not null,
  email text not null,
  phone text,
  message text,
  details jsonb not null default '{}'::jsonb,
  status text not null default 'novo' check (status in ('novo','em_tratamento','fechado')),
  handled_by uuid references core.profiles(id)
);
create index contact_requests_created_at_idx on core.contact_requests (created_at desc);
alter table core.contact_requests enable row level security;
-- Só o servidor (service role) insere; staff lê e trata.
create policy staff_read on core.contact_requests for select using (core.is_staff());
create policy staff_update on core.contact_requests for update using (core.is_staff());
