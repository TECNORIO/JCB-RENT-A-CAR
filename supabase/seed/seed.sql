-- seed.sql — dados iniciais de EXEMPLO (frota e tarifas fictícias; editar no back-office /admin).
-- Executar depois das migrações: psql ... < supabase/seed/seed.sql

insert into core.locations (id, name, address, lat, lng, counter_hours, kiosk_24h, delivery_radius_km, delivery_fee_per_km, status, phone, email)
values ('11111111-1111-1111-1111-111111111111', 'Balcão Santo Tirso',
  'Rua José Dias da Costa 128, 4780-279 Santo Tirso', 41.3416, -8.4778,
  '{"mon":["09:00","19:00"],"tue":["09:00","19:00"],"wed":["09:00","19:00"],"thu":["09:00","19:00"],"fri":["09:00","19:00"],"sat":["09:00","13:00"],"sun":[]}',
  true, 10, 1.00, 'ativa', '252 026 026', 'geral@jcbrentacar.com')
on conflict (id) do nothing;

insert into core.vehicle_categories (id, code, name, segment, seats, doors, transmission, fuel, min_age, base_excess, deposit, luggage, features, image_key, sort_order) values
 ('22222222-0000-0000-0000-000000000001','L-A','Citadino',          'ligeiro',  4,5,'manual',    'gasolina', 18, 900, 300, '1 mala',        '{"Ar condicionado","Bluetooth","Ideal para cidade"}', 'car-compact', 10),
 ('22222222-0000-0000-0000-000000000002','L-B','Económico',         'ligeiro',  5,5,'manual',    'gasolina', 18, 1000,400, '2 malas',       '{"Ar condicionado","Bluetooth","Apple CarPlay","Cruise control"}', 'car-compact', 20),
 ('22222222-0000-0000-0000-000000000003','L-C','Familiar',          'ligeiro',  5,5,'automática','diesel',   21, 1200,500, '3 malas',       '{"Caixa automática","Ar climatizado","GPS integrado","Câmara traseira"}', 'car-family', 30),
 ('22222222-0000-0000-0000-000000000004','L-SUV','SUV',             'ligeiro',  5,5,'automática','híbrido',  23, 1500,600, '3 malas',       '{"Híbrido","Caixa automática","Cruise control adaptativo","GPS"}', 'car-family', 40),
 ('22222222-0000-0000-0000-000000000005','C-VAN-S','Carrinha pequena','comercial',2,4,'manual',  'diesel',   21, 1200,500, '3 m³ de carga', '{"Porta lateral","Divisória de carga","Bluetooth"}', 'van-cargo', 50),
 ('22222222-0000-0000-0000-000000000006','C-VAN-L','Carrinha grande', 'comercial',3,4,'manual',  'diesel',   23, 1500,700, '12 m³ de carga','{"3 lugares","Porta lateral","Ganchos de amarração","Sensores traseiros"}', 'van-cargo', 60)
on conflict (code) do nothing;

-- Frota de exemplo (matrículas fictícias) — substituir pela frota real no admin
insert into core.vehicles (location_id, category_id, plate, make, model, year, km, status, next_service_km) values
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000001','AA-01-JC','Fiat','500',2023,21500,'disponivel',30000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000001','AA-02-JC','Toyota','Aygo X',2024,9800,'disponivel',20000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000002','AB-03-JC','Ford','Fiesta',2022,48200,'disponivel',60000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000002','AB-04-JC','Renault','Clio',2023,31000,'disponivel',45000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000002','AB-05-JC','Peugeot','208',2024,12400,'disponivel',30000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000003','AC-06-JC','Peugeot','308 SW',2023,38900,'disponivel',45000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000003','AC-07-JC','Volkswagen','Golf Variant',2022,55300,'disponivel',60000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000004','AD-08-JC','Toyota','C-HR',2024,15700,'disponivel',30000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000004','AD-09-JC','Hyundai','Tucson',2023,29100,'manutencao',30000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000005','AE-10-JC','Renault','Kangoo',2022,61200,'disponivel',75000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000005','AE-11-JC','Citroën','Berlingo Van',2023,34800,'disponivel',45000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000006','AF-12-JC','Renault','Master L2H2',2021,88400,'disponivel',100000),
 ('11111111-1111-1111-1111-111111111111','22222222-0000-0000-0000-000000000006','AF-13-JC','Ford','Transit L3H2',2022,72900,'disponivel',90000)
on conflict (plate) do nothing;

insert into core.coverage_packages (code, name, description, price_per_day, excess, sort_order) values
 ('BASICA','Básica','Incluída. Franquia base da categoria.',0,0,10),
 ('MEDIA','Média','Reduz a franquia para metade.',8,0,20),
 ('PREMIUM','Premium','Franquia zero, vidros e pneus incluídos.',16,0,30)
on conflict (code) do nothing;

insert into core.extras (code, name, description, price_per_day, price_flat, max_qty) values
 ('GPS','GPS','Navegador portátil',4,null,1),
 ('CADEIRA_CRIANCA','Cadeira de criança','Grupo 1–3 (9–36 kg)',5,null,2),
 ('CADEIRA_BEBE','Cadeira de bebé','Grupo 0+ (0–13 kg)',5,null,1),
 ('CONDUTOR_ADICIONAL','Condutor adicional','Mais um condutor autorizado',6,null,2),
 ('KM_ILIMITADOS','Km ilimitados','Sem limite de quilometragem',7,null,1),
 ('PORTA_BICICLETAS','Porta-bicicletas','Até 2 bicicletas',null,25,1)
on conflict (code) do nothing;

-- Tarifas de exemplo (€/dia) por categoria e escalão de duração; época base 2027
insert into core.rates (category_id, season, valid_from, valid_to, min_days, max_days, price_per_day, price_per_month, km_included_per_day, price_per_extra_km, origin)
select c.id, 'base', date '2026-12-01', date '2027-12-31', e.min_days, e.max_days,
  round(p.base * e.factor, 2), case when e.min_days = 30 then round(p.base * 0.55 * 30, 2) end, 250, 0.15, 'manual'
from (values ('L-A',29.0),('L-B',34.0),('L-C',44.0),('L-SUV',59.0),('C-VAN-S',45.0),('C-VAN-L',69.0)) as p(code, base)
join core.vehicle_categories c on c.code = p.code
cross join (values (2,6,1.00),(7,29,0.85),(30,null,0.65)) as e(min_days, max_days, factor)
where not exists (select 1 from core.rates r where r.category_id = c.id);

insert into core.message_templates (code, channel, subject, body) values
 ('confirmacao','whatsapp',null,'Olá {{nome}}, a sua reserva {{ref}} está confirmada: {{categoria}}, levantamento {{levantamento}} em {{local}}. Contrato: {{link_contrato}}'),
 ('confirmacao','email','Reserva {{ref}} confirmada — JCB Rent a Car','Olá {{nome}},\n\nA sua reserva {{ref}} está confirmada.\nViatura: {{categoria}}\nLevantamento: {{levantamento}} — {{local}}\nDevolução: {{devolucao}}\nTotal: {{total}}\n\nContrato para assinatura: {{link_contrato}}\n\nJCB Rent a Car · 252 026 026 · geral@jcbrentacar.com'),
 ('lembrete_24h','whatsapp',null,'Olá {{nome}}, amanhã às {{hora}} tem o levantamento da sua viatura em {{local}}. Traga a carta de condução e o documento de identificação.'),
 ('instrucoes_dia','whatsapp',null,'Bom dia {{nome}}! Hoje às {{hora}}: {{instrucoes}}. Qualquer dúvida responda a esta mensagem.'),
 ('avaliacao','whatsapp',null,'Obrigado por escolher a JCB, {{nome}}! Avalie a sua experiência e ganhe 50 pontos: {{link_avaliacao}}'),
 ('assinatura','email','Contrato {{ref}} para assinatura','Olá {{nome}}, assine o seu contrato aqui: {{link_assinatura}}'),
 ('cancelamento','email','Reserva {{ref}} cancelada','Olá {{nome}}, a reserva {{ref}} foi cancelada. Reembolso: {{reembolso}}.'),
 ('prolongamento','email','Adenda ao contrato {{ref}}','Olá {{nome}}, o prolongamento até {{nova_devolucao}} está pronto para assinatura: {{link_assinatura}}')
on conflict (code) do nothing;

insert into core.feature_flags (key, enabled) values
 ('reservas_online', true), ('pagamento_online', false), ('portal_b2b', false), ('chatbot', false),
 ('pricing_engine', false), ('rfq_marketplace', false), ('telematica', false), ('visao_computacional', false)
on conflict (key) do nothing;

-- Balcões futuros (abrem quando a administração mudar o estado para 'ativa' em /admin/balcoes)
insert into core.locations (id, name, address, lat, lng, counter_hours, kiosk_24h, status, notes) values
 ('11111111-1111-1111-1111-111111111112', 'Balcão Leiria', 'Morada a definir, Leiria', 39.7437, -8.8071,
  '{"mon":["09:00","19:00"],"tue":["09:00","19:00"],"wed":["09:00","19:00"],"thu":["09:00","19:00"],"fri":["09:00","19:00"],"sat":["09:00","13:00"],"sun":[]}',
  false, 'em_abertura', 'Abertura a confirmar pela administração'),
 ('11111111-1111-1111-1111-111111111113', 'Balcão Lisboa', 'Morada a definir, Lisboa', 38.7223, -9.1393,
  '{"mon":["09:00","19:00"],"tue":["09:00","19:00"],"wed":["09:00","19:00"],"thu":["09:00","19:00"],"fri":["09:00","19:00"],"sat":["09:00","13:00"],"sun":[]}',
  false, 'em_abertura', 'Abertura a confirmar pela administração')
on conflict (id) do nothing;

-- Agente de exemplo agregado a Santo Tirso (editar/eliminar no admin)
insert into core.agents (location_id, kind, status, code, name, email, phone, commission_pct) values
 ('11111111-1111-1111-1111-111111111111', 'comercial', 'ativo', 'ST-001', 'Agente de exemplo', 'agente@jcbrentacar.com', '+351910242448', 5)
on conflict (code) do nothing;

-- Pendentes da administração (espelho de docs/tarefas_pendentes/README.md)
insert into core.pending_tasks (title, owner, blocks, priority) values
 ('Fotografias reais das viaturas e logótipo em alta resolução', 'JCB', 'Tarefa 0.6', 'alta'),
 ('Frota real (matrícula, marca, modelo, ano, km, categoria) e tarifas atuais', 'JCB', 'Go-live (24)', 'alta'),
 ('Servidor Hetzner: IP, tipo, SO, diagnóstico e via de acesso', 'JCB', 'Tarefa 24', 'alta'),
 ('Software de faturação certificado (Triplex10 a confirmar) e chaves de API', 'JCB', 'Tarefa 19', 'alta'),
 ('Conta Stripe (teste e produção), MB WAY/Multibanco', 'JCB', 'Tarefa 12', 'alta'),
 ('WhatsApp Business API (360dialog) para o 910 242 448 e templates', 'JCB', 'Tarefa 15', 'media'),
 ('Resend + SPF/DKIM/DMARC de jcbrentacar.com', 'JCB', 'Tarefa 15/24', 'media'),
 ('Assinatura digital: DocuSeal no servidor ou conta Yousign', 'Claude/JCB', 'Tarefa 14', 'media'),
 ('Chave Google Maps Platform', 'JCB', 'Tarefa 8 (produção)', 'media'),
 ('Fornecedor de OCR/Document AI', 'Claude propõe, JCB aprova', 'Tarefa 11', 'media'),
 ('Moradas, horários e data de abertura de Leiria e Lisboa', 'JCB', 'Ativação dos balcões', 'baixa'),
 ('Lista final de redes sociais para o rodapé', 'JCB', '—', 'baixa'),
 ('Recalibração do cronograma SIGA com o BPF; contratação dos 2 perfis', 'JCB', 'Gates SIGA', 'alta'),
 ('DPIA e DPAs com fornecedores antes da Fase C', 'Claude redige, JCB aprova', 'Tarefa 36', 'media'),
 ('Fornecedor de telemática OBD (até 30 viaturas)', 'JCB', 'Tarefa 30', 'baixa'),
 ('Licenças Power BI Pro', 'JCB', 'Tarefa 35', 'baixa'),
 ('Textos legais definitivos (contrato, termos, cancelamento, privacidade)', 'JCB/advogado', 'Go-live (24)', 'alta');
