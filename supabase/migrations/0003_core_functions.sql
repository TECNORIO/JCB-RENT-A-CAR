-- 0003_core_functions.sql — gerado a partir de docs/03-modelo-de-dados.md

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
