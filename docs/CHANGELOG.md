# Changelog

- 2026-12-29 — Tarefa 0 concluída: projeto desacoplado do Lovable (vite.config explícito com Nitro `node-server`, adaptador `email` em vez de `@lovable.dev/email-js`, clientes Supabase simplificados, `error-reporting.ts` com Sentry opcional, drizzle substituído por `supabase/migrations/0000–0008`, `contact_requests` em `core`). `bun run build`, `test`, `lint` e `typecheck` verdes; servidor Node arranca e serve `/`, `/frota`, `/reserva`.
- 2026-12-29 — Seed de exemplo: 1 estação, 6 categorias, 13 viaturas fictícias, coberturas, extras, tarifas 2027, templates de mensagens e feature flags.
- 2026-12-28 — Importação do front-end gerado no Lovable e do pack de desenvolvimento v1.0.
- 2026-12-29 — Tarefa 5 concluída: migrações 0000–0008 aplicáveis a um Postgres limpo (`scripts/db-local.sh reset`), seed de exemplo, 11 testes SQL de regras e RLS (`supabase/test/rls.test.sql`), frota do site a ler da base de dados via funções de servidor (`src/modules/frota/repository.server.ts`), Playwright com 3 testes e CI no GitHub Actions (typecheck, lint, unit, SQL, build, e2e).
