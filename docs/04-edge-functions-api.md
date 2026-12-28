# Edge Functions, RPCs e integrações

Toda a lógica de negócio corre aqui. O front-end chama apenas estas funções e vistas RLS; nunca integrações externas diretamente.

## Convenções comuns

- Pasta `supabase/functions/<nome>/index.ts`; input validado com zod; resposta `{ ok: true, data }` ou `{ ok: false, error: { code, message, details? } }` com HTTP 400/401/403/404/409/422/500.
- Autenticação: JWT do Supabase no header; funções públicas (pesquisa, rascunho) aceitam anónimo com rate-limit por IP (60/min); webhooks validam assinatura do fornecedor; jobs usam `service_role` e são disparados por `pg_cron` + `pg_net`.
- Idempotência: toda a função que escreve aceita `Idempotency-Key` e guarda o resultado 24 h.
- Cada escrita relevante passa pelos triggers de auditoria; cada chamada a IA grava em `ai_runs`.
- Erros de negócio têm códigos estáveis em PT: `reserva_minima_2_dias`, `fora_do_raio`, `idade_insuficiente`, `carta_insuficiente`, `sem_disponibilidade`, `nao_cancelavel`, `contrato_nao_assinado`, `viatura_com_reserva_seguinte`.

## Funções P0 (MVP)

| Função | Gatilho | Input | Output | Tabelas / integrações |
| --- | --- | --- | --- | --- |
| `search-availability` | POST público | `{ location_id, pickup:{kind,address?,at}, return:{kind,address?,at}, driver_age, licence_years, segment }` | `[{ category, available_count, price:{ per_day, days, subtotal, young_driver_fee, delivery_fee, total }, excess, min_age, badges[] }]` | `available_categories()`, `applicable_rate()`, Maps Distance Matrix (raio) |
| `suggest-vehicle` | POST público | `{ text, period?, location_id }` | `[{ category_id, reason }]` (máx. 3) | LLM com lista de categorias como contexto; `ai_runs` |
| `booking-draft` | POST/PUT | passo atual + dados desse passo | `{ booking_id, resume_token, step, totals }` | `bookings` (rascunho), `booking_items`; e-mail de retoma quando o cliente deixa e-mail |
| `booking-quote` | POST | `{ booking_id, coverage_id, extras[], payment_mode, points_to_use }` | `{ items[], subtotal, discounts, total, deposit, points_earned }` | recalcula tudo em `modules/precos/rules` no servidor |
| `booking-submit` | POST | `{ booking_id, customer, documents_paths[], accept_terms }` | `{ payment:{ client_secret, deposit_client_secret }, booking_ref }` | `customers` (upsert), Stripe PaymentIntent (+ pré-autorização caução), estado `pendente_pagamento` |
| `stripe-webhook` | POST Stripe | evento assinado | 200 | `payments`; `payment_intent.succeeded` → `confirm-booking`; `payment_intent.payment_failed` → mantém pendente; `charge.refunded` → `payments` |
| `confirm-booking` | interno | `{ booking_id }` | `{ vehicle_id, contract_id }` | `assign_vehicle()`, `generate-contract`, `send-message(confirmacao)`, `points_ledger(ganho)`, `invoicing.issue` |
| `generate-contract` | interno | `{ booking_id, kind }` | `{ contract_id, pdf_path, sign_url }` | template HTML→PDF, Storage `contracts`, adaptador `signature` |
| `signature-webhook` | POST fornecedor | evento | 200 | `contracts.status = assinado`, PDF assinado para Storage |
| `ocr-document` | POST autenticado | `{ path, kind: 'cc'\|'carta'\|'morada' }` | `{ fields:{...}, confidence, warnings[] }` | Document AI; valida idade e anos de carta; `ai_runs` |
| `send-message` | interno / cron | `{ template_code, booking_id\|customer_id, channel[] }` | `{ message_ids[] }` | `message_templates`, adaptadores `whatsapp`, `email`; retries com backoff |
| `whatsapp-webhook` | POST 360dialog | mensagem inbound | 200 | `conversations`, `messages`; encaminha para `chatbot-reply` se flag ativa |
| `cancel-booking` | POST | `{ booking_id }` | `{ fee, refund }` | `cancel_fee()`, Stripe refund, estado `cancelada`, `send-message(cancelamento)` |
| `admin-checkin` / `admin-checkout` | POST staff | `{ booking_id, km, fuel, photos[] }` | `{ inspection_id, differences[] }` | `inspections`, `vehicles.status/km`, bloqueio se contrato não assinado |
| `invoicing-issue` | interno | `{ payment_id }` | `{ invoice_id, pdf_path }` | adaptador `invoicing` (API certificada AT); Storage `invoices` |
| `mart-refresh` | cron horário | — | — | `refresh materialized view concurrently` em todas as `mart.*` |

## Funções P1 (Fase B)

| Função | Gatilho | Resumo |
| --- | --- | --- |
| `extend-booking` | POST cliente/WhatsApp | verifica reserva seguinte, recalcula ao preço em vigor, cobra diferença, gera adenda (`generate-contract` kind adenda) |
| `company-register` / `company-invite-driver` / `company-approve-booking` | POST | NIF validado (VIES), `b2b.*`, aprovação muda `pendente_aprovacao` → `confirmada` sem pagamento online |
| `company-monthly-invoice` | cron dia 1 | fatura consolidada por empresa via `invoicing` |
| `driver-service-request` / `driver-service-quote` | POST | `driver_services`; orçamento pelo admin converte em reserva |
| `plan-deliveries` | cron 06:00 + manual | ordena `deliveries` do dia por rota (Maps Directions) e atribui motoristas |
| `telematics-ingest` | POST fornecedor / polling | `telematics_events` (partição mensal), atualiza `vehicles.km/fuel`, cria alertas DTC |
| `maintenance-plan` | cron diário | ordens por km/tempo; muda estado da viatura |
| `pricing-rules-run` | cron diário 05:00 | aplica regras (época, ocupação prevista, pisos/tetos) e escreve `rates` com `origin = pricing_engine` |
| `chatbot-reply` | interno (WhatsApp/web) | LLM com ferramentas: `search-availability`, `booking-status`, `extend-booking`, `invoice-link`, `handoff`; RAG sobre FAQ/termos; registo `automated = true` |
| `points-redeem` / `points-expire` | POST / cron | `points_ledger` |
| `export-report` | POST staff | CSV/PDF de reservas, pagamentos, ocupação |
| `costs-import` | POST financeiro | CSV mensal do software de contabilidade → `mart.fact_costs` |

## Funções P2 (Fases C/D)

| Função | Resumo |
| --- | --- |
| `pricing-forecast` | modelo de procura por categoria/semana; escreve previsões e tarifas propostas; A/B por categoria; `ai_runs` |
| `no-show-score` | ao confirmar: risco 0–1 e caução sugerida dentro de limites; override no admin |
| `damage-detect` | após inspeção: compara fotos antes/depois via API de deteção; `damages` com confiança; relatório PDF |
| `predictive-maintenance` | semanal: previsão de avaria/intervenção por viatura a partir de telemática + histórico |
| `voice-webhook` | telefonia: STT → `chatbot-reply` → TTS; handoff para balcão |
| `fines-ingest` | e-mail/PDF → OCR → matching matrícula+período → `fines_tolls_claims` → notificação e cobrança |
| `recommend-extras` | passo 2: 2 sugestões contextuais; marca `booking_items.recommended` |
| `knowledge-assist` | admin: pergunta → resposta com fonte (procedimentos, tarifas, seguros); mesmo índice RAG do chatbot |
| `sentiment-batch` | noturno: `reviews`, `conversations` → sentimento, temas, alertas |
| `customer-scores` | semanal: LTV e churn por cliente/empresa |
| `staffing-forecast` | semanal: tráfego de balcão por hora → escala sugerida |
| `ota-sync` | channel manager: disponibilidade e tarifas de saída; reservas de entrada com `channel = ota` |
| `rfq-fanout` / `rfq-competitor-watch` / `rfq-close` | conforme DRAFT RFQ: alvos, agregados anonimizados (n ≥ 3, rate-limit), fecho com comissão 5% |
| `public-api` | REST com `api_keys` + scopes: `GET /availability`, `POST /bookings`, `GET /bookings/:ref`, `GET /invoices`; OpenAPI em `/api/docs` |

## Adaptadores (`src/integrations/`)

| Adaptador | Interface mínima | Implementações |
| --- | --- | --- |
| `payments` | `createIntent(amount, meta)`, `authorizeDeposit(amount, meta)`, `capture(id)`, `refund(id, amount)`, `verifyWebhook(req)` | `mock`, `stripe` |
| `signature` | `createEnvelope(pdf, signers[], meta)`, `getStatus(id)`, `download(id)`, `verifyWebhook(req)` | `mock`, `docuseal` (alternativa `yousign`) |
| `whatsapp` | `sendTemplate(to, code, vars)`, `sendText(to, body)`, `parseInbound(req)` | `mock`, `dialog360` (alternativa `twilio`) |
| `email` | `send(to, template, vars, attachments?)` | `mock`, `resend` |
| `invoicing` | `issueInvoice(customer, lines, payment)`, `issueCreditNote(invoice_id)`, `getPdf(id)` | `mock`, `<software certificado AT>` |
| `telematics` | `listDevices()`, `pullEvents(since)`, `parseWebhook(req)` | `mock`, `<fornecedor SaaS>`, futuro `jcbbord` |
| `maps` | `distanceKm(a, b)`, `geocode(address)`, `optimizeRoute(stops[])` | `mock`, `google` |
| `ocr` | `extract(path, kind)` | `mock`, `<document AI>` |
| `llm` | `chat(messages, tools?)`, `embed(text)` | `mock`, `<fornecedor>` |
| `vision` | `detectDamage(before[], after[])` | `mock`, `<fornecedor>` |
