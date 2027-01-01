# Backlog sequenciado

> **Tarefa 0 — desacoplar do Lovable: Feito (2026-12-29)**, exceto 0.6 (fotos/logótipo reais: à espera da JCB).
> **Tarefas 5, 6 e 9 — Feito (2026-12-29)** em base local; aplicar no servidor quando existir (tarefa 24). **Tarefas 7, 8, 10 e 11 — Feito (2026-12-29 / 2027-01-01)** — 11 fica «à espera de credenciais» (OCR_API_KEY) para o OCR real. Próxima: 12 (Stripe: `booking-submit` + webhook) e 13 (`confirm-booking`). Pendentes da administração em `docs/tarefas_pendentes/`.
> **Novo âmbito (28/12, gerente)**: balcões Leiria e Lisboa em abertura + agentes por balcão — esquema e testes feitos (migração 0009); os ecrãs `/admin/balcoes` e `/admin/agentes` entram na tarefa 17 (admin) e o portal de agentes na Fase D.

Tarefas na ordem em que devem ser executadas; cada uma referencia o módulo da especificação e termina com o seu critério de aceitação.

## Sprint 0 — dezembro 2026 (em curso no Lovable)

| #   | Tarefa                                                                                                                                             | Módulo | Depende de | Estado    | Critério de aceitação                                                |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------- | --------- | -------------------------------------------------------------------- |
| 1   | Design system (tokens, Button, VehicleCard, BookingWidget, StepProgress, Badge, SectionDivider)                                                    | —      | —          | Feito     | Tokens em config; nenhuma cor hardcoded                              |
| 2   | Homepage, header sticky, rodapé, WhatsApp flutuante, páginas estáticas (empresas, com condutor, longa duração, contacto, legais)                   | M1     | 1          | Feito     | Lighthouse ≥ 90 mobile                                               |
| 3   | Frota e ficha de viatura com dados mock; wizard 4 passos estático; pagamento simulado                                                              | M1–M3  | 1          | Feito     | Fluxo completo navega sem erros a 375 px                             |
| 4   | `i18n/pt-PT.ts`, adaptadores mock em `src/integrations/`                                                                                           | —      | —          | Feito     | Nenhum texto em JSX; interfaces exportadas                           |
| 5   | Ligar Supabase ao projeto Lovable; aplicar `0001`–`0004` + `0008`; seed de categorias, coberturas, extras, tarifas, templates; importar frota real | Dados  | —          | Por fazer | Testes RLS com 3 perfis passam; `select` anónimo a `customers` falha |
| 6   | `docs/DECISIONS.md`, `CHANGELOG.md`, `RUNBOOK.md`; CI (lint, Vitest, Playwright smoke)                                                             | —      | —          | Por fazer | CI verde no GitHub                                                   |

## Fase A — MVP (jan–fev 2027) → gate: go-live do site

| #   | Tarefa                                                                                                  | Módulo | Depende de | Estado    | Critério de aceitação                             |
| --- | ------------------------------------------------------------------------------------------------------- | ------ | ---------- | --------- | ------------------------------------------------- |
| 7   | `modules/precos/rules.ts` + testes (escalões, época, jovem, entrega, modalidades, pontos, cancelamento) | M2/M3  | 5          | Por fazer | 100% dos casos-limite do separador 1 §4           |
| 8   | `search-availability` + widget ligado (Maps raio 10 km)                                                 | M2     | 7          | Por fazer | Critérios M2                                      |
| 9   | `/frota` e `/frota/:id` a ler de `vehicle_categories`/`vehicles`/`rates`                                | M1     | 5          | Por fazer | Preço «desde» correto para 2 dias                 |
| 10  | `booking-draft`, `booking-quote`, retoma por e-mail                                                     | M3     | 7          | Por fazer | Rascunho sobrevive a refresh e a 72 h             |
| 11  | `ocr-document` + passo 3 com pré-preenchimento e validação de idade/carta                               | M3/M4  | 10         | Por fazer | 90% dos campos preenchidos em documentos de teste |
| 12  | Stripe: `booking-submit`, `stripe-webhook`, caução, 3 modalidades, MB WAY/Multibanco                    | M3     | 10         | Feito (2027-01-01; MB WAY/Multibanco à espera da conta Stripe) | Webhook confirma; sem webhook expira em 30 min    |
| 13  | `confirm-booking`: `assign_vehicle`, pontos, página de confirmação                                      | M3     | 12         | Feito (2027-01-01) | Viatura atribuída; `no_overlap` nunca viola       |
| 14  | `generate-contract` (templates por tipo, declaração < 24 anos) + `signature` DocuSeal + webhook         | M4     | 13         | Por fazer | PDF assinado em Storage em < 10 min no teste      |
| 15  | `send-message` + templates WhatsApp (360dialog) e e-mail; lembrete e avaliação por cron                 | M5     | 13         | Por fazer | Confirmação em < 60 s; retries                    |
| 16  | `whatsapp-webhook` → `conversations`/`messages`; inbox no admin (Realtime)                              | M5     | 15         | Por fazer | Mensagem inbound visível em < 5 s                 |
| 17  | Admin: auth e-mail+password+2FA, perfis, dashboard, reservas, calendário, frota, clientes, config/flags | M6     | 5          | Por fazer | RLS por perfil verificada                         |
| 18  | `admin-checkin`/`checkout` com 8 fotos, km, combustível; `damages` manual                               | M6     | 17         | Por fazer | Check-in bloqueado sem contrato assinado          |
| 19  | `invoicing-issue` com software certificado AT; PDF ao cliente                                           | M3     | 12         | Por fazer | Fatura emitida por pagamento capturado            |
| 20  | `cancel-booking` com regra 48 h e reembolso Stripe                                                      | M7     | 12         | Por fazer | Casos 49 h / 47 h / < 48 h de antecedência        |
| 21  | `mart` core (`fact_bookings`, `fact_fleet_days`, `fact_contacts`) + `kpi_siga` v1 + `mart-refresh`      | Dados  | 13, 16     | Por fazer | Ocupação e RevPAC batem com cálculo manual        |
| 22  | SEO técnico (SSR/prerender, schema.org, sitemap, OG), GA4 + Meta Pixel, Cloudflare, Sentry              | —      | 2          | Por fazer | Lighthouse SEO ≥ 90; eventos de funil no GA4      |
| 23  | Playwright: reserva completa nas 3 modalidades; QA de linguagem PT-PT; acessibilidade AA                | —      | 12–20      | Por fazer | Suite verde; zero termos BR                       |
| 24  | Go-live: DNS, domínio, e-mail autenticado (SPF/DKIM/DMARC), backups, runbook                            | —      | 23         | Por fazer | Site em produção com 1.ª reserva real             |

## Fase B — Operar (mar–abr 2027) → gate: Fase 1 SIGA fechada, DPIA

| #   | Tarefa                                                                                                              | Módulo     | Depende de | Estado    | Critério de aceitação                               |
| --- | ------------------------------------------------------------------------------------------------------------------- | ---------- | ---------- | --------- | --------------------------------------------------- |
| 25  | Área de cliente (magic link, reservas, documentos, QUIKPASS, pontos, RGPD)                                          | M7         | 24         | Por fazer | Critérios M7                                        |
| 26  | `extend-booking` com adenda assinada                                                                                | M7         | 14         | Por fazer | Recusa se reserva seguinte                          |
| 27  | Portal B2B: registo com NIF, condutores, tarifas contratadas, aprovação, fatura mensal; perfis seguradora e oficina | M8         | 24         | Por fazer | Critérios M8                                        |
| 28  | Serviços com condutor e longa duração: pedidos, agenda de motoristas, renovação digital                             | M9         | 24         | Por fazer | Critérios M9                                        |
| 29  | Entregas ao domicílio: `deliveries`, `plan-deliveries` com rotas                                                    | M10        | 24         | Por fazer | Rota do dia ordenada e atribuída                    |
| 30  | Telemática: adaptador real (fornecedor escolhido), `telematics-ingest`, alertas DTC, até 30 viaturas                | M10        | 24         | Por fazer | km atualizados em < 5 min                           |
| 31  | `maintenance-plan` por km/tempo; viatura em manutenção sai do calendário                                            | M10        | 30         | Por fazer | Ordem criada a 1 000 km / 30 dias                   |
| 32  | `pricing-rules-run` (época, ocupação, pisos/tetos) + ecrã de tarifas no admin                                       | M11        | 21         | Por fazer | `rates` com origem pricing\_engine; override manual |
| 33  | Chatbot v1 (`chatbot-reply`: FAQ, cotação, estado, extensão, fatura, handoff) no WhatsApp e no site                 | M12        | 16, 26     | Por fazer | ≥ 70% de 50 cenários resolvidos em staging          |
| 34  | Automação de backoffice v1: reconciliação Stripe ↔ faturas ↔ cauções; classificação de e-mails                      | M6         | 19         | Por fazer | Relatório diário de diferenças                      |
| 35  | `costs-import` + `fact_costs`, `fact_finance`, `fact_maintenance`; `kpi_siga` completo; Power BI ligado             | Dados      | 21, 31     | Por fazer | 20 KPIs SIGA calculados por mês                     |
| 36  | DPIA (telemática, scoring, visão) e DPAs com fornecedores; política de retenção ativa                               | Compliance | 30         | Por fazer | Documentos aprovados pelo gerente                   |

## Fase C — IA (abr–jun 2027) → gate: Fase 2 SIGA fechada, testes de aceitação

| #   | Tarefa                                                                                                | Módulo | Depende de | Estado    | Critério de aceitação                   |
| --- | ----------------------------------------------------------------------------------------------------- | ------ | ---------- | --------- | --------------------------------------- |
| 37  | `recommend-extras` no passo 2 (inclui upgrade de classe)                                              | M12    | 25         | Por fazer | Taxa de aceitação medida                |
| 38  | `no-show-score` + depósito dinâmico com limites e override                                            | M12    | 21         | Por fazer | Caução dentro dos limites; auditado     |
| 39  | `damage-detect` + relatório comparativo; revisão < 0,7                                                | M12    | 18         | Por fazer | Critério M12                            |
| 40  | `pricing-forecast` (modelo por categoria/semana) + A/B; desconto one-way; proteção de classes         | M11    | 32, 35     | Por fazer | Erro de previsão reportado em `ai_runs` |
| 41  | `predictive-maintenance` v1 + anomalias de combustível/km + `driving_scores`                          | M12    | 30, 31     | Por fazer | Ordens automáticas com justificação     |
| 42  | Voicebot (`voice-webhook`, STT/TTS PT) ligado ao mesmo assistente                                     | M12    | 33         | Por fazer | Chamada de teste cria cotação           |
| 43  | `fines-ingest` (multas, portagens, sinistros) com cobrança                                            | M12    | 19         | Por fazer | DSO medido no `mart`                    |
| 44  | `knowledge-assist` (assistente de balcão e de conhecimento) no admin                                  | M12    | 33         | Por fazer | Respostas com fonte                     |
| 45  | `sentiment-batch`, `customer-scores` (LTV/churn), chatbot multilingue (EN/ES/FR) e i18n EN/ES do site | M12    | 33         | Por fazer | Alertas e scores visíveis no CRM        |
| 46  | `ota-sync` (channel manager)                                                                          | M11    | 32         | Por fazer | Reserva OTA entra com `channel = ota`   |

## Fase D — Consolidar e fechar (jul–ago 2027) → gate: relatório final, ROC/CC

| #   | Tarefa                                                                                                                                                        | Módulo  | Depende de | Estado    | Critério de aceitação                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------- | --------- | -------------------------------------- |
| 47  | API pública com `api_keys` e OpenAPI; `staffing-forecast`; copiloto BI (Q&A sobre `mart`) no admin; multi-estação (2.ª `location` de teste)                   | M13/M12 | 27, 35     | Por fazer | Parceiro de teste cria reserva por API |
| 48  | RFQ Marketplace (rent-a-car): `rfq-fanout`, `competitor-watch`, `rfq-close`; formação por função, playbooks, relatório final de KPIs e evidências para ROC/CC | M13     | 47         | Por fazer | Pedido de pagamento final submetido    |
