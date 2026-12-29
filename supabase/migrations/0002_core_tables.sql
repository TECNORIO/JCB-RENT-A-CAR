-- 0002_core_tables.sql — gerado a partir de docs/03-modelo-de-dados.md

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
