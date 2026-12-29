-- 0004_core_rls.sql — gerado a partir de docs/03-modelo-de-dados.md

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
create policy staff_write_rates on core.rates for insert with check (core.current_role() in ('gerente','financeiro'));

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
  or (core.is_staff() and (core.current_role() in ('gerente','financeiro') or location_id = core.current_location())));
create policy booking_staff_write on core.bookings for update using (core.is_staff() and core.current_role() <> 'financeiro');
-- Inserção e transições de estado só por Edge Functions (service role); o cliente nunca insere diretamente.

create policy items_follow_booking on core.booking_items for select using (exists (select 1 from core.bookings b where b.id = booking_id));
create policy payments_follow_booking on core.payments for select using (exists (select 1 from core.bookings b where b.id = booking_id));
create policy contracts_follow_booking on core.contracts for select using (exists (select 1 from core.bookings b where b.id = booking_id));
create policy points_own on core.points_ledger for select using (customer_id in (select id from core.customers where profile_id = auth.uid()) or core.is_staff());
create policy reviews_public on core.reviews for select using (true);

-- Operação: só staff
create policy staff_only on core.inspections for all using (core.is_staff()) with check (core.is_staff());
create policy staff_only on core.damages for all using (core.is_staff()) with check (core.is_staff());
create policy staff_only on core.maintenance_orders for all using (core.is_staff() or core.current_role() = 'oficina');
create policy staff_only on core.telematics_events for select using (core.is_staff());
create policy staff_only on core.conversations for all using (core.is_staff());
create policy staff_only on core.messages for all using (core.is_staff());
create policy staff_only on core.fines_tolls_claims for all using (core.is_staff());
create policy staff_only on core.deliveries for all using (core.is_staff() or driver_id = auth.uid());
create policy staff_only on core.driver_services for all using (core.is_staff() or driver_id = auth.uid());
create policy staff_only on core.message_templates for all using (core.is_staff());
create policy gerente_only on core.ai_runs for select using (core.current_role() = 'gerente');
create policy gerente_only on core.audit_logs for select using (core.current_role() in ('gerente','financeiro'));
create policy gerente_flags on core.feature_flags for update using (core.current_role() = 'gerente');
