-- 0008_storage.sql — gerado a partir de docs/03-modelo-de-dados.md

insert into storage.buckets (id, name, public) values
  ('fleet','fleet',true), ('documents','documents',false), ('contracts','contracts',false),
  ('inspections','inspections',false), ('invoices','invoices',false);
-- Políticas: fleet leitura pública; documents/contracts/invoices: dono (customer) ou staff; inspections: staff.
-- Retenção: job diário elimina objetos de 'documents' cujo contrato terminou há mais de 30 dias.
select cron.schedule('purge_documents','30 3 * * *', $$select core.purge_expired_documents()$$);
select cron.schedule('expire_points','0 4 * * *', $$select core.expire_points()$$);
select cron.schedule('expire_drafts','*/15 * * * *', $$update core.bookings set status='cancelada' where status='pendente_pagamento' and updated_at < now() - interval '30 minutes'$$);
select cron.schedule('mark_no_show','*/10 * * * *', $$update core.bookings set status='no_show' where status='confirmada' and lower(period) < now() - interval '2 hours' and not exists (select 1 from core.inspections i where i.booking_id=bookings.id and i.kind='checkin')$$);
