-- 0011_customer_documents.sql — documentos do cliente (OCR/KYC) e jobs de retenção/pontos

create type core.document_kind as enum ('cc','carta','morada','passaporte');
create type core.document_status as enum ('carregado','validado','rejeitado','eliminado');

create table core.customer_documents (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references core.customers(id),
  booking_id uuid references core.bookings(id),
  kind core.document_kind not null,
  storage_path text not null,                  -- bucket privado 'documents' (ou .data/documents em dev)
  mime text, bytes int,
  ocr jsonb,                                   -- campos extraídos + confiança + avisos
  ocr_provider text, ocr_model_version text,
  status core.document_status not null default 'carregado',
  reviewed_by uuid references core.profiles(id),
  purge_after date,                            -- fim do contrato + DOC_RETENTION_DAYS
  created_at timestamptz not null default now()
);
create index on core.customer_documents (customer_id, kind);
create index on core.customer_documents (booking_id);
alter table core.customer_documents enable row level security;
create policy own_documents on core.customer_documents for select
  using (customer_id in (select id from core.customers where profile_id = auth.uid()) or core.is_staff());
create policy staff_review on core.customer_documents for update using (core.is_staff());
create trigger audit_customer_documents after insert or update or delete on core.customer_documents
  for each row execute function core.audit();

-- Retenção: DOC_RETENTION_DAYS (30) depois do fim do contrato. O ficheiro é apagado pela função de servidor
-- (Storage); aqui marca-se o registo e limpa-se o OCR com dados pessoais.
create or replace function core.purge_expired_documents() returns int language plpgsql security definer as $$
declare n int;
begin
  with due as (
    update core.customer_documents d set status = 'eliminado', ocr = null
    where d.status <> 'eliminado'
      and coalesce(d.purge_after,
            (select (upper(b.period))::date + 30 from core.bookings b where b.id = d.booking_id),
            (d.created_at::date + 90)) < current_date
    returning 1)
  select count(*) into n from due;
  return n;
end $$;

-- Pontos: expiram 24 meses depois de ganhos
create or replace function core.expire_points() returns int language plpgsql security definer as $$
declare n int;
begin
  with due as (
    select l.customer_id, sum(l.points) as pts
    from core.points_ledger l
    where l.kind in ('ganho','avaliacao') and l.expires_at < now()
      and not exists (select 1 from core.points_ledger x where x.kind = 'expiracao' and x.booking_id is not distinct from l.booking_id and x.customer_id = l.customer_id and x.created_at > l.created_at)
    group by l.customer_id)
  insert into core.points_ledger (customer_id, kind, points)
  select customer_id, 'expiracao', -pts from due where pts > 0;
  get diagnostics n = row_count;
  update core.customers c set points_balance = (select coalesce(sum(points),0) from core.points_ledger l where l.customer_id = c.id);
  return n;
end $$;
