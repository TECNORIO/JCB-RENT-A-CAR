# JCB Rent a Car — Pack de Desenvolvimento v1.0

28 de dez. de 2026 · @Estudar Jo

Este pack dá a um agente de desenvolvimento tudo o que precisa para construir a plataforma JCB Rent a Car sem perguntas: este separador são as instruções ao agente; os restantes contêm a especificação funcional, o modelo de dados em SQL, os contratos das Edge Functions e o backlog sequenciado.

## 1. Missão e contexto

Construir a plataforma web da **J C B Rent – Rent A Car, Lda** (Santo Tirso, Porto): site público de reservas, área de cliente, portal de empresas, back-office e camada de IA, pronta para produção até **agosto de 2027**, cumprindo os compromissos do projeto PRR **JCB AI Solutions (SIGA 25242)**.

**Utilizadores**: cliente particular (mobile-first, 70% das sessões), gestor de empresa (desktop), turista internacional (EN/ES na Fase 2), equipa de balcão e operações, gerente.

**Metas que o software tem de tornar mensuráveis**: reserva em menos de 3 minutos; conversão visita→reserva ≥ 4%; 80% menos reservas por telefone/e-mail; ≥ 70% de contactos automatizados; ocupação +8 p.p.; RevPAC +10%; downtime −25%; NPS +9.

**Fontes de verdade, por ordem de precedência**

1. Este pack (separadores 1–5).
2. O documento [JCB Rent a Car — Arquitetura da Plataforma v1.0](https://claude.ai/artifact/NhnjkUEY2VuARGB27tThw4), em especial as secções 6 (dados), 7 (IA), 9 (segurança) e 11 (cobertura SIGA).
3. Os documentos originais do Projeto: PRD v1.0, Instruções site (Ana), Design Comparativo, DRAFT RFQ, formulário SIGA 25242.

Em caso de conflito, vale a fonte de ordem mais baixa. Uma dúvida que nenhuma fonte resolve → o agente escolhe a opção mais simples que respeite as regras de negócio, regista-a em `docs/DECISIONS.md` e continua.

## 2. Stack e convenções obrigatórias

| Camada      | Escolha                                                                                                                                                                                                                                                                         | Notas                                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Front-end   | TanStack Start (React 19 + Vite + Nitro) + TypeScript estrito, Tailwind 4, shadcn/ui, TanStack Router/Query, react-hook-form + zod                                                                                                                                              | Repositório `TECNORIO/JCB-RENT-A-CAR`, branch `main`; o Lovable já não é usado                                   |
| Backend     | Supabase: Postgres 15 (RLS em tudo, `btree_gist`, `pg_cron`, `pg_net`), Auth (magic link clientes; e-mail+password+2FA admin), Storage (buckets privados), Edge Functions (Deno/TypeScript), Realtime                                                                           | Migrações versionadas em `supabase/migrations/`, nunca alterações manuais na consola                             |
| Esquemas    | `core` (operação), `b2b`, `rfq`, `mart` (analítico, vistas materializadas), `public` só para vistas expostas                                                                                                                                                                    | `location_id` em todas as entidades operacionais                                                                 |
| Integrações | Adaptadores em `src/integrations/<nome>/` com interface + mock + implementação real: `payments` (Stripe), `signature` (DocuSeal), `whatsapp` (360dialog), `invoicing` (API de faturação certificada AT), `telematics` (SaaS → JCBBORD), `email` (Resend/Brevo), `maps` (Google) | Chamados apenas a partir de Edge Functions; segredos no Supabase Vault                                           |
| IA          | Edge Functions orquestram APIs externas (LLM com function calling, Document AI, deteção de danos); modelos próprios de previsão em `ai/` (Python, agendados)                                                                                                                    | Toda a saída de IA grava `model_version`, `confidence`, `created_by = 'ai'` e passa por override manual no admin |
| BI          | Esquema `mart` lido pelo Power BI Pro; dashboards internos no admin                                                                                                                                                                                                             | KPIs SIGA calculados em vistas, nunca à mão                                                                      |
| Qualidade   | ESLint + Prettier; Vitest para regras de negócio (`*.rules.test.ts`); Playwright para os 4 passos da reserva; Lighthouse ≥ 90 (performance, acessibilidade, SEO)                                                                                                                | CI no GitHub (Actions)                                                                                           |

**Estrutura de pastas**

```text
src/
  routes/              rotas (TanStack Router): index, frota, frota.$id, reserva.*, conta.*, empresas.*, admin.*
  modules/<modulo>/    reservas, frota, precos, clientes, empresas, contratos, comunicacao, admin, ia
     components/ hooks/ rules.ts rules.test.ts queries.ts types.ts
  components/jcb/      design system (Button, VehicleCard, BookingWidget, StepProgress, Badge, SectionDivider)
  integrations/<nome>/ interface.ts mock.ts <fornecedor>.ts
  i18n/pt-PT.ts        todos os textos visíveis; en.ts e es.ts na Fase 2
  lib/                 supabase client, formatadores (€, datas pt-PT), validações zod partilhadas
supabase/
  migrations/          0001_core.sql … (ver separador 3)
  functions/<nome>/    uma pasta por Edge Function (ver separador 4)
  seed/                frota e tarifas reais da JCB
docs/                  DECISIONS.md, CHANGELOG.md, RUNBOOK.md
```

**Convenções**

- Língua: português europeu em toda a interface e nos comentários de domínio. Proibido: aluguel, retirada, celular, veículo (sentido BR), «você». Usar: aluguer, levantamento, devolução, viatura, carrinha, telemóvel, balcão, caução, franquia, NIF.
- Design: tokens em `tailwind.config.ts` e `index.css` (preto #1A1A1A, amarelo #FFD700, hover #E6C200, off-white #FFFDF0, cinza #F5F5F5, texto secundário #5C5C5C, verde #2D9E5F, vermelho #D63B3B); títulos Barlow Condensed em maiúsculas, corpo Inter; raios 4/8/12 px; nunca cores hardcoded nos componentes.
- Datas e horas em `Europe/Lisbon`; moeda EUR com vírgula decimal (1 234,50 €).
- Toda a lógica de preço, disponibilidade e validação de regras vive em `modules/*/rules.ts` (puro, testado) e é reexecutada no servidor (Edge Function) antes de gravar — o browser só pré-visualiza.
- Cada tabela nova nasce com RLS ativo e pelo menos uma política; cada Edge Function valida o JWT e o perfil.
- Commits pequenos, mensagens em português no imperativo («Adiciona cálculo de suplemento jovem»).

## 3. Regras de negócio canónicas

Estas regras são a referência única; a especificação funcional e os testes derivam daqui.

| Área                    | Regra                                                                                                                                                                                                                                                     | Constante / parâmetro                                                                  |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Reserva                 | Duração mínima 2 dias (48 h); datas passadas bloqueadas; antecedência mínima 2 h para balcão, 0 h para quiosque                                                                                                                                           | `MIN_RENTAL_DAYS = 2`                                                                  |
| Reserva                 | Buffer de limpeza entre alugueres da mesma viatura: 3 h; viatura só é atribuída na confirmação, a pesquisa trabalha por categoria                                                                                                                         | `CLEANING_BUFFER_HOURS = 3`                                                            |
| Locais                  | Balcão Santo Tirso (horário presencial), morada num raio de 10 km do balcão (taxa de entrega por km, mínimo 0 €), Quiosque Self-Service (24 h)                                                                                                            | `DELIVERY_RADIUS_KM = 10`                                                              |
| Condutor                | Idade mínima 18 anos e 2 anos de carta para todos; 18–23 anos: suplemento 12 €/dia, máx. 120 €/aluguer; declaração de experiência anexa ao contrato                                                                                                       | `YOUNG_DRIVER_MAX_AGE = 23`, `YOUNG_DRIVER_FEE_DAY = 12`, `YOUNG_DRIVER_FEE_CAP = 120` |
| Preço                   | Preço total = (diária × dias) + extras + coberturas + suplementos + entrega − descontos − pontos; sem taxas escondidas; diária por categoria × época × duração (escalões 2–6, 7–29, 30+ dias)                                                             | tabela `rates`                                                                         |
| Pagamento               | 3 modalidades: 100% online (desconto 5%), 50% online + 50% balcão (preço base), 100% balcão (+5%); métodos cartão, MB WAY, Multibanco; cartão de crédito obrigatório para pré-autorização da caução (valor da franquia da categoria, ajustável por risco) | `PAY_ONLINE_DISCOUNT = 0.05`, `PAY_COUNTER_SURCHARGE = 0.05`                           |
| Cancelamento            | Até 48 h antes do levantamento: reembolso total; menos de 48 h: cobrança de 50% do total; reservas criadas com menos de 48 h de antecedência: não canceláveis                                                                                             | `CANCEL_FREE_HOURS = 48`, `CANCEL_FEE_PCT = 0.5`                                       |
| Pontos                  | 1 ponto por 1 € pago online; 100 pontos = 5 € de desconto (resgate em múltiplos de 100); +50 pontos por avaliação publicada; validade 24 meses; só com conta                                                                                              | `POINTS_PER_EUR = 1`, `POINTS_REDEEM_BLOCK = 100`, `POINTS_BLOCK_VALUE = 5`            |
| Estados da viatura      | disponível → reservada → alugada → devolvida → em\_limpeza → disponível; manutenção (bloqueia calendário); vendida (sai da pesquisa, mantém histórico)                                                                                                    | enum `vehicle_status`                                                                  |
| Estados da reserva      | rascunho → pendente\_pagamento → confirmada → em\_curso → concluída; cancelada; no\_show (2 h após a hora de levantamento sem check-in)                                                                                                                   | enum `booking_status`                                                                  |
| Prolongamento           | Pedido na área de cliente ou WhatsApp; recalculado ao preço em vigor; exige assinatura digital de adenda; bloqueado se a viatura tiver reserva seguinte                                                                                                   | —                                                                                      |
| Serviço com condutor    | Transfers, eventos, longa duração com motorista, mudanças rápidas; preço por hora (mín. 2 h), por km ou por dia; motorista é recurso agendável                                                                                                            | tabela `driver_services`                                                               |
| Longa duração / renting | Contrato mensal (≥ 30 dias) com km incluídos e preço por km extra; renovação digital; proposta sob pedido                                                                                                                                                 | escalão 30+                                                                            |
| Empresas                | Conta com NIF validado; condutores pré-aprovados; tarifas contratadas; fatura mensal consolidada; aprovação opcional por gestor                                                                                                                           | esquema `b2b`                                                                          |
| Documentos              | Identificação, carta e comprovativo de morada recolhidos no passo 3, validados por OCR; imagens eliminadas 30 dias após o fim do contrato; dados mínimos ficam na ficha                                                                                   | `DOC_RETENTION_DAYS = 30`                                                              |
| Comunicação             | Confirmação imediata (WhatsApp + e-mail); lembrete 24 h antes; instruções no dia; pedido de avaliação 24 h após devolução; tudo em PT-PT, templates aprovados                                                                                             | tabela `message_templates`                                                             |

## 4. Ordem de trabalho e definição de pronto

**Sequência (não saltar etapas)**

1. Aplicar as migrações do separador 3 e o seed da frota; correr os testes de RLS.
2. Ligar o front-end existente ao Supabase módulo a módulo: frota → pesquisa/disponibilidade → wizard de reserva → pagamentos (Stripe em modo teste) → contratos → comunicação → área de cliente → admin.
3. Só depois: portal B2B, serviços com condutor e longa duração, telemática, chatbot v1, pricing por regras.
4. Só depois: módulos de IA (separador 2, P2) por ordem de valor SIGA: OCR/KYC completo, recomendador, no-show, visão computacional, preditiva, voicebot, assistentes de balcão e conhecimento, sentimento, LTV/churn.
5. Por fim: API pública, RFQ, multi-estação, forecast de staffing.

Seguir o separador 5 (Backlog) tarefa a tarefa; uma tarefa bloqueada por decisão externa (chaves de API, contas de fornecedor) é implementada contra o mock do adaptador e marcada «à espera de credenciais».

**Definição de pronto para cada tarefa**

- [ ] Regras em `rules.ts` com testes unitários a passar (incluindo casos-limite: 2 dias exatos, 47 h 59 min antes do levantamento, 23 anos e 364 dias)
- [ ] Migração aplicada, RLS testada com três perfis (anónimo, cliente, admin)
- [ ] Edge Function valida input com zod, devolve erros tipados e regista em `audit_logs` quando altera dados
- [ ] Ecrã funciona a 375 px e em desktop; sem texto brasileiro; sem cores fora dos tokens
- [ ] Fluxo testado com Playwright quando toca na reserva ou no pagamento
- [ ] Textos em `i18n/pt-PT.ts`; nada hardcoded em JSX
- [ ] `docs/CHANGELOG.md` atualizado com uma linha; decisão não óbvia em `docs/DECISIONS.md`
- [ ] Nenhuma regressão: o fluxo de reserva completo continua a funcionar de ponta a ponta

## 5. O que o agente nunca faz

- Nunca calcula o preço final, aplica descontos ou confirma disponibilidade apenas no browser — o servidor recalcula sempre.
- Nunca guarda chaves de API, tokens ou segredos no código ou no front-end; só no Supabase Vault / secrets das Edge Functions.
- Nunca desativa RLS, usa `service_role` no cliente, nem cria políticas `USING (true)` em tabelas com dados pessoais.
- Nunca guarda dados de cartão; o Stripe trata tudo. Nunca guarda imagens de documentos fora do bucket privado `documents`, nem além da retenção.
- Nunca deixa uma decisão de IA com impacto financeiro (preço, caução, dano imputado, recusa KYC) sem override manual e sem registo em `audit_logs`.
- Nunca expõe identidade ou preço exato de um concorrente no RFQ; bandas só com n ≥ 3.
- Nunca escreve texto em português do Brasil, nem usa «você»; nunca introduz cores, fontes ou raios fora dos tokens.
- Nunca apaga migrações aplicadas, nem altera o esquema sem nova migração.
- Nunca envia mensagens reais (WhatsApp, e-mail, SMS) a partir de ambientes que não sejam produção; em dev/staging os adaptadores usam mocks.
- Nunca remove funcionalidades existentes para implementar novas — tudo entra atrás de feature flag.

---

## Onde está o resto do pack

- `docs/01-notas-stack-tanstack.md` — notas de arquitetura herdadas do front-end existente (TanStack Start)
- `docs/02-especificacao-funcional.md` — módulos M1–M13, user stories e critérios de aceitação
- `docs/03-modelo-de-dados.md` — migrações SQL 0001–0008 (criar os ficheiros em `supabase/migrations/`)
- `docs/04-edge-functions-api.md` — contratos das funções de servidor e adaptadores
- `docs/05-backlog.md` — tarefas sequenciadas; começar pela Tarefa 0 abaixo e depois pela primeira «Por fazer»
- `docs/06-deploy-servidor.md` — deploy no servidor JCB (Docker Compose + Caddy + Supabase self-hosted)

Documento vivo (pode ter alterações mais recentes): https://claude.ai/artifact/CzuFyzEon8ZTPzhfvjhjot

## Estado do repositório e Tarefa 0 — desacoplar do Lovable (fazer ANTES do backlog)

O código em `src/` foi gerado no Lovable (dez 2026) e já cumpre: design system preto/amarelo, homepage com widget, frota com dados mock, wizard de 4 passos com pagamento simulado, páginas de serviços, `i18n/pt-PT.ts`, regras em `src/modules/reservas/rules.ts` com testes, adaptadores mock em `src/integrations/`. O stack é **TanStack Start (React 19, Vite, Nitro) + Tailwind 4 + shadcn**, não Vite SPA puro: as «Edge Functions» do pack são implementadas como _server functions_ / rotas de API do TanStack Start dentro do mesmo servidor Node, chamando o Supabase self-hosted. Onde o pack diz «Edge Function», ler «server function em `src/server/<nome>.ts`».

Tarefa 0 (critério de pronto: `bun install && bun run build && bun run test` verdes, sem nenhuma dependência `@lovable.dev/*`):

1. `vite.config.ts`: substituir `@lovable.dev/vite-tanstack-config` por configuração explícita — `tanstackStart({ server: { entry: 'server' } })`, `viteReact()`, `tailwindcss()`, `tsconfigPaths()`, Nitro com preset `node-server` (não cloudflare); alias `@` → `src`.
2. `package.json`: remover `@lovable.dev/vite-tanstack-config` e `@lovable.dev/email-js`; em `src/lib/requests.functions.ts` trocar `notifyOwner` pelo adaptador `email` (Resend) para geral@jcbrentacar.com.
3. `src/integrations/supabase/`: simplificar `client.ts`/`client.server.ts` para `createClient(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY)` (browser) e `createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)` (servidor, só em código server-side); apagar `previewAuthStorage.ts`, `auth-attacher.ts` e `cron-auth.ts` se só servirem o preview do Lovable; `supabase/config.toml` → `project_id = "jcb-rent-a-car"`.
4. `src/lib/lovable-error-reporting.ts` (stub) → `src/lib/error-reporting.ts` com Sentry; atualizar `src/routes/__root.tsx`.
5. `drizzle/`: a tabela `contact_requests` passa a `core.contact_requests` na migração `0002`; remover `drizzle.config.ts`/`drizzle-kit` (as migrações são SQL puro em `supabase/migrations/`).
6. `src/assets/*.jpg` e `public/favicon.ico` são marcadores de posição gerados automaticamente: substituir pelas fotografias reais da JCB (P&B com apontamento amarelo) e pelo logótipo (`Logo Jcb.jpg` no Projeto).
7. Confirmar que `Dockerfile` constrói (`docker build -t jcb .`) e que `deploy/docker-compose.yml` arranca localmente.
