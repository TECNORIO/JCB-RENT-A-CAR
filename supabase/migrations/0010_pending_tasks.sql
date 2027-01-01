-- 0010_pending_tasks.sql — pendentes da administração (aparecem em /admin/pendentes)
create type core.task_priority as enum ('baixa','media','alta');
create type core.task_status as enum ('pendente','em_curso','concluida');
create table core.pending_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  details text,
  owner text not null default 'JCB',                 -- quem resolve (JCB, Claude, advogado…)
  blocks text,                                       -- tarefa do backlog que bloqueia
  priority core.task_priority not null default 'media',
  status core.task_status not null default 'pendente',
  due_date date,
  created_by uuid references core.profiles(id),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table core.pending_tasks enable row level security;
create policy staff_read_tasks on core.pending_tasks for select using (core.is_staff());
create policy gerente_manage_tasks on core.pending_tasks for all
  using (core.user_role() in ('gerente','operacoes')) with check (core.user_role() in ('gerente','operacoes'));
create trigger audit_pending_tasks after insert or update or delete on core.pending_tasks
  for each row execute function core.audit();

-- Limpeza de rascunhos expirados (retoma válida 72 h; apagados 7 dias depois)
select cron.schedule('purge_drafts','15 4 * * *',
  $$delete from core.bookings where status = 'rascunho' and coalesce(resume_expires_at, created_at + interval '72 hours') < now() - interval '7 days'$$);
