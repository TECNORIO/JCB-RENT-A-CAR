# Tarefas pendentes (administração)

Lista viva do que ficou por decidir ou por entregar. Cada item tem dono e, quando existe, a tarefa do backlog a que bloqueia. A mesma lista vive na tabela `core.pending_tasks` e aparece em `/admin/pendentes` quando o back-office estiver feito (tarefa 17). Fechar um item = mover para «Concluídos» no fim deste ficheiro.

| #   | Pendente                                                                                                                               | Dono                      | Bloqueia                          | Prioridade |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | --------------------------------- | ---------- |
| 1   | Fotografias reais das viaturas (P&B com apontamento amarelo) e logótipo em alta resolução                                              | JCB                       | Tarefa 0.6                        | Alta       |
| 2   | Frota real (matrícula, marca, modelo, ano, km, categoria) e tarifas atuais — o seed é fictício                                         | JCB                       | Go-live (24)                      | Alta       |
| 3   | Servidor Hetzner: IP, tipo, SO, resultado de `uname -a; free -h; df -h /; docker ps; ss -tlnp` e via de acesso (chave SSH ou comandos) | JCB                       | Tarefa 24 (deploy), Supabase real | Alta       |
| 4   | Software de faturação certificado: confirmar «Triplex10» (não encontrado) ou escolher InvoiceXpress/Moloni/Vendus; chaves de API       | JCB                       | Tarefa 19                         | Alta       |
| 5   | Conta Stripe (modo teste e produção), ativação de MB WAY/Multibanco                                                                    | JCB                       | Tarefa 12                         | Alta       |
| 6   | WhatsApp Business API: conta 360dialog para o 910 242 448; aprovação dos templates                                                     | JCB                       | Tarefa 15                         | Média      |
| 7   | E-mail transacional: conta Resend e registos SPF/DKIM/DMARC de jcbrentacar.com (no WHM/DNS atual)                                      | JCB                       | Tarefa 15/24                      | Média      |
| 8   | Assinatura digital: instalar DocuSeal no servidor (ou conta Yousign)                                                                   | Claude/JCB                | Tarefa 14                         | Média      |
| 9   | Chave Google Maps Platform (Geocoding + Distance Matrix) — sem ela a geocodificação é simulada                                         | JCB                       | Tarefa 8 em produção              | Média      |
| 10  | OCR/Document AI: escolher fornecedor e chave                                                                                           | Claude propõe, JCB aprova | Tarefa 11                         | Média      |
| 11  | Moradas e horários definitivos dos balcões de Leiria e Lisboa; data de abertura                                                        | JCB                       | Ativação dos balcões              | Baixa      |
| 12  | Lista final de redes sociais para o rodapé (Facebook, Instagram, LinkedIn, Google)                                                     | JCB                       | —                                 | Baixa      |
| 13  | Recalibração do cronograma SIGA com o BPF (M0 = dez 2026, fecho ago 2027); contratação dos 2 perfis até fev 2027                       | JCB                       | Gates SIGA                        | Alta       |
| 14  | DPIA (telemática, scoring, visão computacional) e DPAs com fornecedores antes da Fase C                                                | Claude redige, JCB aprova | Tarefa 36                         | Média      |
| 15  | Fornecedor de telemática OBD para até 30 viaturas (depois JCBBORD)                                                                     | JCB                       | Tarefa 30                         | Baixa      |
| 16  | Power BI Pro: licenças (3–5 utilizadores)                                                                                              | JCB                       | Tarefa 35                         | Baixa      |
| 17  | Textos legais definitivos: contrato, termos e condições, política de cancelamento, privacidade (os atuais são rascunhos)               | JCB/advogado              | Go-live (24)                      | Alta       |

## Concluídos

| Data       | Pendente                                                               |
| ---------- | ---------------------------------------------------------------------- |
| 2026-12-29 | Leiria e Lisboa criados como balcões «em abertura»; agentes por balcão |
