-- Testes de RLS e regras de negócio em SQL. Falha (ON_ERROR_STOP) se algum "assert" rebentar.
\set ON_ERROR_STOP on
begin;

-- Dados de teste
insert into auth.users (id, email) values
  ('a0000000-0000-0000-0000-000000000001','cliente@teste.pt'),
  ('a0000000-0000-0000-0000-000000000002','outro@teste.pt'),
  ('a0000000-0000-0000-0000-000000000003','balcao@jcbrentacar.com');
insert into core.profiles (id, role, location_id, full_name) values
  ('a0000000-0000-0000-0000-000000000001','cliente',null,'Cliente Teste'),
  ('a0000000-0000-0000-0000-000000000002','cliente',null,'Outro Cliente'),
  ('a0000000-0000-0000-0000-000000000003','balcao','11111111-1111-1111-1111-111111111111','Balcão');
insert into core.customers (id, profile_id, email, full_name, birth_date, licence_issue_date) values
  ('c0000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000001','cliente@teste.pt','Cliente Teste','1990-01-01','2010-01-01'),
  ('c0000000-0000-0000-0000-000000000002','a0000000-0000-0000-0000-000000000002','outro@teste.pt','Outro Cliente','1995-01-01','2015-01-01');

-- Reserva do cliente 1 (2 dias, categoria L-B)
insert into core.bookings (id, location_id, customer_id, category_id, pickup_kind, return_kind, period, driver_age, licence_years, segment, status, total)
select 'b0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'c0000000-0000-0000-0000-000000000001', c.id,
  'balcao','balcao', tstzrange(now() + interval '5 days', now() + interval '7 days'), 30, 10, 'ligeiro', 'confirmada', 100
from core.vehicle_categories c where c.code='L-B';

-- 1) Regra: reserva de 1 dia é recusada pela constraint
do $$ begin
  begin
    insert into core.bookings (location_id, category_id, pickup_kind, return_kind, period, driver_age, licence_years, segment)
    select '11111111-1111-1111-1111-111111111111', id, 'balcao','balcao', tstzrange(now()+interval '5 days', now()+interval '6 days'), 30, 10, 'ligeiro' from core.vehicle_categories where code='L-B';
    raise exception 'FALHOU: reserva de 1 dia foi aceite';
  exception when check_violation then raise notice 'OK 1: reserva de 1 dia recusada'; end;
end $$;

-- 2) Regra: condutor de 17 anos recusado
do $$ begin
  begin
    insert into core.bookings (location_id, category_id, pickup_kind, return_kind, period, driver_age, licence_years, segment)
    select '11111111-1111-1111-1111-111111111111', id, 'balcao','balcao', tstzrange(now()+interval '5 days', now()+interval '8 days'), 17, 0, 'ligeiro' from core.vehicle_categories where code='L-B';
    raise exception 'FALHOU: condutor de 17 anos aceite';
  exception when check_violation then raise notice 'OK 2: condutor de 17 anos recusado'; end;
end $$;

-- 3) Atribuição automática de viatura e exclusão de sobreposição (buffer 3 h)
select core.assign_vehicle('b0000000-0000-0000-0000-000000000001') as viatura_atribuida \gset
do $$ declare v uuid; begin
  select vehicle_id into v from core.bookings where id='b0000000-0000-0000-0000-000000000001';
  if v is null then raise exception 'FALHOU: viatura não atribuída'; end if;
  begin
    insert into core.bookings (location_id, category_id, vehicle_id, pickup_kind, return_kind, period, driver_age, licence_years, segment, status)
    values ('11111111-1111-1111-1111-111111111111', (select category_id from core.vehicles where id=v), v, 'balcao','balcao',
      tstzrange(now() + interval '7 days 1 hour', now() + interval '9 days 1 hour'), 30, 10, 'ligeiro', 'confirmada');
    raise exception 'FALHOU: sobreposição dentro do buffer de 3 h foi aceite';
  exception when exclusion_violation then raise notice 'OK 3: sobreposição com buffer recusada'; end;
end $$;

-- 4) Disponibilidade: a categoria L-B tem 3 viaturas, uma ocupada no período → 2 disponíveis
do $$ declare n int; begin
  select available_count into n from core.available_categories('11111111-1111-1111-1111-111111111111',
    tstzrange(now() + interval '5 days', now() + interval '7 days'), 'ligeiro') a
    join core.vehicle_categories c on c.id=a.category_id where c.code='L-B';
  if n <> 2 then raise exception 'FALHOU: esperava 2 L-B disponíveis, tenho %', n; end if;
  raise notice 'OK 4: disponibilidade por categoria = %', n;
end $$;

-- 5) Tarifa aplicável: 2 dias → escalão 2–6; 10 dias → escalão 7–29 (mais barato por dia)
do $$ declare r2 numeric; r10 numeric; cat uuid; begin
  select id into cat from core.vehicle_categories where code='L-B';
  select price_per_day into r2 from core.applicable_rate(cat, '11111111-1111-1111-1111-111111111111', date '2027-03-01', 2);
  select price_per_day into r10 from core.applicable_rate(cat, '11111111-1111-1111-1111-111111111111', date '2027-03-01', 10);
  if r2 is null or r10 is null or r10 >= r2 then raise exception 'FALHOU: escalões % / %', r2, r10; end if;
  raise notice 'OK 5: tarifas L-B 2 dias=% 10 dias=%', r2, r10;
end $$;

-- 6) Cancelamento: a 5 dias → 0; a 47 h → 50 €; criada há < 48 h de antecedência → null
do $$ declare f numeric; begin
  select core.cancel_fee('b0000000-0000-0000-0000-000000000001') into f;
  if f <> 0 then raise exception 'FALHOU: taxa a 5 dias = %', f; end if;
  select core.cancel_fee('b0000000-0000-0000-0000-000000000001', now() + interval '5 days' - interval '47 hours') into f;
  if f <> 50 then raise exception 'FALHOU: taxa a 47 h = %', f; end if;
  raise notice 'OK 6: cancelamento 0 € a 5 dias, 50 € a 47 h';
end $$;

-- 7) RLS anónimo: lê catálogo, não lê clientes nem reservas
set local role anon;
do $$ declare n int; begin
  select count(*) into n from core.vehicle_categories; if n < 6 then raise exception 'FALHOU: anon não vê categorias'; end if;
  select count(*) into n from core.customers; if n <> 0 then raise exception 'FALHOU: anon vê clientes'; end if;
  select count(*) into n from core.bookings; if n <> 0 then raise exception 'FALHOU: anon vê reservas'; end if;
  raise notice 'OK 7: anónimo vê catálogo e nada pessoal';
end $$;
reset role;

-- 8) RLS cliente: vê só a sua reserva e ficha
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000002","role":"authenticated"}', true);
do $$ declare n int; begin
  select count(*) into n from core.bookings; if n <> 0 then raise exception 'FALHOU: cliente 2 vê reservas de outros (%)', n; end if;
  select count(*) into n from core.customers; if n <> 1 then raise exception 'FALHOU: cliente 2 vê % fichas', n; end if;
  raise notice 'OK 8: cliente 2 não vê a reserva do cliente 1';
end $$;
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
do $$ declare n int; begin
  select count(*) into n from core.bookings; if n <> 1 then raise exception 'FALHOU: cliente 1 vê % reservas', n; end if;
  raise notice 'OK 9: cliente 1 vê a sua reserva';
end $$;

-- 9) RLS balcão: vê reservas da sua estação; não vê audit_logs
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000003","role":"authenticated"}', true);
do $$ declare n int; begin
  select count(*) into n from core.bookings; if n <> 1 then raise exception 'FALHOU: balcão vê % reservas', n; end if;
  select count(*) into n from core.audit_logs; if n <> 0 then raise exception 'FALHOU: balcão vê audit_logs'; end if;
  raise notice 'OK 10: balcão vê reservas da estação e não vê auditoria';
end $$;
reset role;

-- 10) Auditoria: a inserção da reserva ficou registada
do $$ declare n int; begin
  select count(*) into n from core.audit_logs where table_name='bookings'; if n < 1 then raise exception 'FALHOU: sem audit_logs'; end if;
  raise notice 'OK 11: % registos de auditoria em bookings', n;
end $$;

rollback;

-- ===== 0009: balcões e agentes =====
begin;
-- 12) Público só vê balcões ativos (Leiria e Lisboa em abertura ficam escondidos)
set local role anon;
do $$ declare n int; begin
  select count(*) into n from core.locations; if n <> 1 then raise exception 'FALHOU: anon vê % balcões', n; end if;
  raise notice 'OK 12: público vê só o balcão ativo';
end $$;
reset role;
-- 13) Reserva num balcão em abertura é recusada
do $$ begin
  begin
    insert into core.bookings (location_id, category_id, pickup_kind, return_kind, period, driver_age, licence_years, segment, status)
    select '11111111-1111-1111-1111-111111111112', id, 'balcao','balcao', tstzrange(now()+interval '5 days', now()+interval '8 days'), 30, 10, 'ligeiro', 'confirmada'
    from core.vehicle_categories where code='L-B';
    raise exception 'FALHOU: reserva em balcão inativo aceite';
  exception when raise_exception then
    if sqlerrm <> 'balcao_inativo' then raise; end if;
    raise notice 'OK 13: reserva em balcão em abertura recusada';
  end;
end $$;
-- 14) Abrir Leiria muda active para true e fica auditado; depois aceita reservas
update core.locations set status = 'ativa' where id = '11111111-1111-1111-1111-111111111112';
do $$ declare ok boolean; n int; begin
  select active into ok from core.locations where id='11111111-1111-1111-1111-111111111112';
  if not ok then raise exception 'FALHOU: active não sincronizado'; end if;
  select count(*) into n from core.audit_logs where table_name='locations'; if n < 1 then raise exception 'FALHOU: abertura não auditada'; end if;
  raise notice 'OK 14: abertura de balcão sincroniza active e audita';
end $$;
-- 15) Agente de outro balcão não pode ser associado; agente do balcão certo pode
do $$ declare ag uuid; cat uuid; begin
  select id into ag from core.agents where code='ST-001';
  select id into cat from core.vehicle_categories where code='L-B';
  begin
    insert into core.bookings (location_id, category_id, pickup_kind, return_kind, period, driver_age, licence_years, segment, agent_id)
    values ('11111111-1111-1111-1111-111111111112', cat, 'balcao','balcao', tstzrange(now()+interval '5 days', now()+interval '8 days'), 30, 10, 'ligeiro', ag);
    raise exception 'FALHOU: agente de outro balcão aceite';
  exception when raise_exception then
    if sqlerrm <> 'agente_de_outro_balcao' then raise; end if;
  end;
  insert into core.bookings (location_id, category_id, pickup_kind, return_kind, period, driver_age, licence_years, segment, agent_id)
  values ('11111111-1111-1111-1111-111111111111', cat, 'balcao','balcao', tstzrange(now()+interval '5 days', now()+interval '8 days'), 30, 10, 'ligeiro', ag);
  raise notice 'OK 15: agente só se associa a reservas do seu balcão';
end $$;
rollback;
