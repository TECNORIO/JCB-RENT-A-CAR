# Adaptadores de integrações

Cada pasta tem `types.ts` (contrato), `mock.server.ts` (implementação simulada) e `index.server.ts`
(escolha da implementação).

- **Nunca** são chamados pelo browser: o sufixo `.server.ts` impede que entrem no código do cliente.
- Só devem ser usados em código de servidor (funções de servidor e rotas `src/routes/api/`, que nesta
  plataforma fazem o papel das Edge Functions), importados dentro do handler.
- Para ligar um fornecedor real: criar `<fornecedor>.server.ts` com o mesmo contrato e trocá-lo em
  `index.server.ts`. As chaves ficam nos segredos do projeto, nunca no código.

| Pasta        | Fornecedor previsto                                            |
| ------------ | -------------------------------------------------------------- |
| `payments`   | Stripe                                                         |
| `signature`  | DocuSeal                                                       |
| `whatsapp`   | 360dialog                                                      |
| `invoicing`  | API de faturação certificada pela AT                           |
| `telematics` | Fornecedor SaaS, a substituir pelo dispositivo próprio JCBBORD |
| `email`      | Resend (ativo quando `RESEND_API_KEY` está definida)           |
