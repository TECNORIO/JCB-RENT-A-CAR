# Decisões de implementação

- 2026-12-29 — **Esquemas expostos ao PostgREST**: as tabelas vivem em `core`/`b2b`/`rfq`/`mart` (não em `public`); o cliente usa `.schema("core")`. Self-hosted: `PGRST_DB_SCHEMAS=public,core,b2b,rfq,mart`; cloud: Settings → API → Exposed schemas. Migração `0000_postgrest_schemas.sql` concede os privilégios.
- 2026-12-29 — **Edge Functions = server functions do TanStack Start** no contentor `app`; jobs agendados por `pg_cron` + `pg_net` chamam `/api/jobs/<nome>` com `Bearer CRON_SECRET` (`src/integrations/supabase/cron-auth.ts`).
- 2026-12-29 — **Reporte de erros**: `src/lib/error-reporting.ts` envia ao Sentry via endpoint envelope quando `VITE_SENTRY_DSN` existe; sem SDK para não pesar o bundle.
- 2026-12-29 — **E-mail transacional**: Resend por API HTTP; remetente `EMAIL_FROM`, destinatário interno `EMAIL_OWNER` (geral@jcbrentacar.com). Sem `RESEND_API_KEY` usa o mock.
- 2026-12-29 — **`contact_requests.kind`** alargado a `sugestao` e `empresa` e com `status`/`handled_by` para o admin tratar pedidos.
- 2026-12-29 — Frota, matrículas e tarifas do seed são fictícias (pedido do gerente): editar em `/admin/frota` e `/admin/config` antes do go-live.
