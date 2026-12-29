# Especificação funcional por módulo

Cada módulo tem user stories, regras, critérios de aceitação verificáveis e os ecrãs envolvidos. Prioridade P0 = MVP (jan–fev 2027), P1 = Fase B (mar–abr), P2 = Fases C/D (abr–ago).

## M1 · Frota e catálogo (P0)

**User stories**

- Como cliente, quero ver a frota por Carros / Carrinhas / Outros com filtros (Comercial/Ligeiro, categoria, transmissão, lugares, combustível) para escolher rapidamente.
- Como cliente, quero ver a ficha da viatura (galeria, características, idade mínima, preço base/dia, franquia, extras) antes de reservar.
- Como operações, quero gerir a ficha de cada viatura e o seu estado para que a pesquisa reflita a realidade.

**Regras**: a pesquisa pública mostra categorias com pelo menos uma viatura `disponível` ou `reservada` sem sobreposição no período; viaturas `vendida` e `manutenção` nunca aparecem; fotos em WebP com lazy-load.

**Critérios de aceitação**

- [ ] `/frota` lista categorias com preço «desde X €/dia» calculado pela tabela `rates` para a duração mínima (2 dias) na época atual.
- [ ] `/frota/:id` mostra idade mínima, franquia base e lista de extras aplicáveis; botão «Reservar» pré-preenche o widget.
- [ ] Admin cria/edita viatura com matrícula única, categoria, km, fotos; mudança de estado fica em `audit_logs`.

**Ecrãs**: `/frota`, `/frota/:id`, `/admin/frota`, `/admin/frota/:id`.

## M2 · Pesquisa e disponibilidade (P0)

**User stories**

- Como cliente, quero indicar local, datas/horas de levantamento e devolução, idade do condutor e tipo (Comercial/Ligeiro) e ver imediatamente as viaturas disponíveis com preço total.
- Como cliente, quero pedir uma sugestão em texto livre («preciso de uma carrinha para 7 pessoas no fim de semana») e receber as categorias adequadas.

**Regras**: validação `MIN_RENTAL_DAYS`, datas passadas, hora dentro do horário do local; morada aceite só se a distância ao balcão ≤ 10 km (Maps Distance Matrix); disponibilidade = categoria com pelo menos uma viatura sem reserva sobreposta (com buffer de 3 h) e sem manutenção; preço total devolvido pelo servidor (`search-availability`).

**Critérios de aceitação**

- [ ] Reserva de 1 dia é recusada com mensagem «Reserva mínima de 2 dias».
- [ ] Morada a 12 km é recusada; a 8 km mostra taxa de entrega.
- [ ] Idade 22 mostra o suplemento jovem na linha de preço; idade 17 bloqueia.
- [ ] Resultado inclui preço total, franquia, idade mínima e badge «Mais popular» na categoria mais reservada nos últimos 90 dias.
- [ ] «Pedir sugestão» devolve até 3 categorias com justificação de uma linha.

**Ecrãs**: widget sticky (todas as páginas), `/reserva?step=1`.

## M3 · Wizard de reserva e pagamento (P0)

**User stories**

- Como cliente, quero concluir a reserva em 4 passos com barra de progresso editável e retomar um rascunho por e-mail.
- Como cliente, quero escolher cobertura e extras, preencher dados e documentos (com OCR), escolher a modalidade de pagamento e pagar.
- Como cliente empresarial, quero reservar com a conta da empresa e tarifas contratadas.

**Regras**: passo 1 itinerário + viatura; passo 2 coberturas (Básica incluída, Média, Premium com franquia reduzida) + extras (GPS, cadeira, condutor adicional, km ilimitados); passo 3 dados (nome, e-mail, telemóvel, data de nascimento, documento, carta com data de emissão, morada + comprovativo, morada de faturação, NIF) com OCR a pré-preencher; passo 4 modalidade de pagamento, método, aceitação de termos, resumo. Rascunho guardado em `bookings` (status `rascunho`) a cada passo; link de retoma válido 72 h. Pagamento via Stripe Payment Intent; caução via pré-autorização separada; confirmação só por webhook.

**Critérios de aceitação**

- [ ] Barra mostra 4 passos; voltar atrás mantém os dados.
- [ ] Passo 3 recusa carta com menos de 2 anos e idade < 18; OCR preenche nome, nº de documento, data de nascimento, nº de carta.
- [ ] Passo 4 mostra as 3 modalidades com os valores exatos (desconto 5% / base / +5%), política de cancelamento e «Vai ganhar N pontos».
- [ ] Webhook `payment_intent.succeeded` muda a reserva para `confirmada`, atribui viatura, gera contrato e dispara confirmação; sem webhook a reserva fica `pendente_pagamento` e expira em 30 min.
- [ ] Página de confirmação com resumo, link para contrato e instruções de levantamento.

**Ecrãs**: `/reserva?step=1..4`, `/reserva/confirmacao/:id`, `/reserva/retomar/:token`.

## M4 · Contratos e KYC (P0)

**User stories**

- Como cliente, quero receber o contrato para assinatura digital e tê-lo sempre disponível na minha conta.
- Como balcão, quero ver o estado da assinatura e emitir adendas de prolongamento sem presença física.

**Regras**: contrato PDF gerado a partir de template por tipo (ligeiro, comercial, com condutor, longa duração) com dados da reserva, coberturas, franquia, declaração de experiência (se < 24 anos) e termos; enviado para assinatura (adaptador `signature`); estado `pendente` → `assinado`; PDF assinado guardado em `contracts` (Storage privado, imutável). Prolongamento gera adenda com o mesmo fluxo. KYC: OCR valida documento e carta; `kyc_status` pendente/validado/recusado; revisão manual no admin.

**Critérios de aceitação**

- [ ] Contrato gerado em menos de 10 s após confirmação; link de assinatura enviado por e-mail e WhatsApp.
- [ ] Cliente < 24 anos vê a declaração de experiência no contrato.
- [ ] Check-in bloqueado no admin enquanto o contrato não está assinado (override com justificação, registado).
- [ ] Imagens de documentos eliminadas por job 30 dias após o fim do contrato.

**Ecrãs**: `/conta/contratos`, `/admin/reservas/:id` (separador Contrato), e-mail/WhatsApp de assinatura.

## M5 · Comunicação omnicanal (P0)

**User stories**

- Como cliente, quero receber confirmação, lembrete e instruções por WhatsApp e e-mail, e poder responder para falar com a JCB.
- Como balcão, quero ver todas as conversas de um cliente num só sítio e responder.

**Regras**: eventos de reserva disparam templates (`message_templates`) via adaptadores `whatsapp` e `email`; inbound WhatsApp cria `conversations`/`messages`; chatbot v1 (P1) responde a FAQ, cotações e estado da reserva, com handoff humano por palavra-chave ou após 2 falhas; todas as mensagens registam `automated` e tempos para os KPIs.

**Critérios de aceitação**

- [ ] Confirmação enviada em < 60 s após `confirmada`; lembrete às 10:00 do dia anterior; pedido de avaliação 24 h após `concluída`.
- [ ] Inbound WhatsApp aparece no admin em tempo real (Realtime) com o cliente identificado pelo número.
- [ ] Falha de envio reagendada 3 vezes com backoff e registada.

**Ecrãs**: `/admin/conversas`, `/admin/conversas/:id`, formulário `/contacto` (honeypot + rate limit).

## M6 · Back-office e dashboards (P0)

**User stories**

- Como gerente, quero ver reservas do dia, ocupação, receita, alertas de manutenção e estado da frota em tempo real.
- Como balcão, quero fazer check-in/out com fotos guiadas e registar danos, km e combustível.
- Como financeiro, quero exportar reservas e pagamentos (CSV/PDF) e ver a reconciliação Stripe ↔ faturas.

**Regras**: perfis gerente, balcão, operações, financeiro com permissões por tabela (RLS); 2FA obrigatório; calendário visual por viatura; check-in/out = `inspections` com fotos (ângulos obrigatórios) + leitura de km/combustível; dashboards lidos do `mart`.

**Critérios de aceitação**

- [ ] Dashboard carrega em < 2 s com reservas do dia, ocupação (viaturas alugadas / disponíveis), receita do mês, alertas.
- [ ] Check-in exige 8 fotos (frente, trás, 4 laterais, interior, painel) e grava km e combustível; check-out compara e lista diferenças.
- [ ] Exportação CSV com filtros por data, estado, canal; PDF do resumo mensal.
- [ ] Balcão não vê dados financeiros; financeiro não altera reservas.

**Ecrãs**: `/admin`, `/admin/reservas`, `/admin/reservas/:id`, `/admin/frota`, `/admin/calendario`, `/admin/checkin/:bookingId`, `/admin/clientes`, `/admin/relatorios`, `/admin/config`.

## M7 · Área de cliente e fidelização (P1)

**User stories**: login por magic link; histórico de reservas; download de contratos e faturas; QUIKPASS (dados e documentos guardados para a próxima reserva); saldo e extrato de pontos; cancelamento conforme política; pedido de prolongamento; consentimentos e exportação/eliminação de dados (RGPD).

**Critérios de aceitação**

- [ ] Cancelamento a 49 h devolve 100%; a 47 h cobra 50%; reserva feita há menos de 48 h não mostra o botão.
- [ ] Prolongamento aprovado gera adenda e cobrança da diferença; recusado se existir reserva seguinte.
- [ ] Resgate de 100 pontos reduz 5 € no passo 4; `points_ledger` mostra ganho, resgate e expiração.
- [ ] «Eliminar a minha conta» anonimiza dados pessoais mantendo registos fiscais.

**Ecrãs**: `/conta`, `/conta/reservas`, `/conta/reservas/:id`, `/conta/documentos`, `/conta/pontos`, `/conta/dados`.

## M8 · Empresas / portal B2B (P1)

**User stories**: gestor cria conta de empresa com NIF validado (VIES/AT), adiciona condutores pré-aprovados e centros de custo; reserva com tarifas contratadas; aprova pedidos dos condutores; recebe fatura mensal consolidada; seguradora pede substituição de viatura para um sinistro; oficina consulta e atualiza ordens de manutenção.

**Critérios de aceitação**

- [ ] Condutor da empresa reserva sem introduzir cartão; a reserva fica `pendente_aprovacao` se a política da empresa o exigir.
- [ ] Fatura consolidada gerada no dia 1 com todas as reservas concluídas do mês anterior.
- [ ] Perfil seguradora só vê as suas substituições; perfil oficina só vê ordens que lhe foram atribuídas.

**Ecrãs**: `/empresas` (público), `/empresas/registo`, `/empresas/painel`, `/empresas/condutores`, `/empresas/reservas`, `/empresas/faturas`.

## M9 · Serviços com condutor e longa duração (P1)

**User stories**: cliente pede orçamento para transfer, evento, longa duração com motorista ou mudança rápida; operações atribui motorista e viatura; cliente pede proposta de renting/aluguer mensal e renova digitalmente.

**Critérios de aceitação**

- [ ] Pedido com condutor cria `driver_service_requests` e notifica operações em < 1 min; orçamento enviado pelo admin converte-se em reserva com motorista.
- [ ] Agenda de motoristas impede dupla marcação.
- [ ] Contrato mensal renova-se por adenda assinada digitalmente 5 dias antes do fim.

**Ecrãs**: `/com-condutor`, `/longa-duracao`, `/admin/motoristas`, `/admin/servicos`.

## M10 · Frota avançada: entregas, telemática e manutenção (P1)

**User stories**: operações planeia entregas/recolhas ao domicílio com rotas otimizadas; a telemática alimenta km, combustível, alertas e localização; manutenções planeadas por km/tempo com alertas; anomalias de combustível/km sinalizadas.

**Critérios de aceitação**

- [ ] `deliveries` do dia ordenadas por rota (Maps) e atribuídas a motorista; estado entregue/recolhido atualiza a reserva.
- [ ] Evento de telemática atualiza `vehicles.km` em < 5 min; DTC cria alerta.
- [ ] Ordem de manutenção prevista a 1 000 km ou 30 dias da próxima revisão; viatura em manutenção sai do calendário.
- [ ] Adaptador `telematics` tem implementação mock e uma real; o JCBBORD futuro só precisa de implementar a mesma interface.

## M11 · Pricing Engine (P1 regras → P2 modelo)

**User stories**: Gestor de Revenue define tarifas base, épocas, escalões, pisos e tetos; o motor ajusta diariamente por ocupação prevista e benchmarks; alterações ficam versionadas com override manual.

**Critérios de aceitação**

- [ ] Fase B: regras (época, escalão de duração, ocupação da semana > 80% → +10%, < 30% → −10%, pisos/tetos) aplicadas por job diário e visíveis em `rates` com `origem = pricing_engine`.
- [ ] Fase C: modelo de previsão por categoria/local/semana com erro reportado em `ai_runs`; A/B por categoria.
- [ ] Desconto one-way e proteção de classes configuráveis.

## M12 · Módulos de IA (P2)

| Módulo                                 | Entrada → saída                                                 | Critério de aceitação                                                                                |
| -------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Chatbot v1 → voicebot                  | mensagens → respostas, cotações, alterações, estado, handoff    | ≥ 70% das conversas resolvidas sem humano em staging com 50 cenários de teste; voz com STT/TTS em PT |
| Recomendador de extras/upgrades        | contexto da reserva → 2 sugestões no passo 2                    | taxa de aceitação medida em `booking_items.recommended`                                              |
| No-show e depósito dinâmico            | reserva → risco 0–1, caução sugerida                            | caução ajustada dentro de limites configurados; override manual                                      |
| Visão computacional check-in/out       | fotos → danos com confiança                                     | danos com confiança < 0,7 vão para revisão; relatório comparativo PDF                                |
| Manutenção preditiva v1                | telemática + histórico → previsão de avaria/próxima intervenção | ordens criadas automaticamente com justificação                                                      |
| Multas, portagens, sinistros           | PDF/e-mail → registo associado ao contrato → cobrança           | matching por matrícula e período; notificação ao cliente; DSO medido                                 |
| Assistente de balcão e de conhecimento | pergunta → resposta com fonte (procedimentos, tarifas, seguros) | respostas citam o documento interno; acesso por perfil                                               |
| Sentimento e qualidade                 | reviews, chats → sentimento, temas, alertas                     | alerta quando 3 avaliações negativas seguidas numa semana                                            |
| LTV/churn                              | histórico → scores por cliente/empresa                          | scores visíveis no CRM; segmentos exportáveis                                                        |
| Forecast de staffing                   | tráfego de balcão → previsão por hora                           | sugestão de escala semanal no admin                                                                  |

## M13 · RFQ Marketplace e API pública (P2)

Conforme a secção 5 do documento de arquitetura e o DRAFT RFQ: `quote_requests`, `quote_responses`, `get_competitor_watch` anonimizada (n ≥ 3), rate-limit, comissão 5% no fecho; API REST com `api_keys`, scopes e OpenAPI publicada em `/api/docs`.
