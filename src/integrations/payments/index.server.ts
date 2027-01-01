import { mockPayments } from "./mock.server";
import { createStripePayments } from "./stripe.server";
import type { PaymentsAdapter } from "./types";

// Apenas servidor. Com STRIPE_SECRET_KEY usa a Stripe; sem chave, simulação (pagamento concluído por simulatePayment).
const key = process.env["STRIPE_SECRET_KEY"];
export const payments: PaymentsAdapter = key
  ? createStripePayments(key, process.env["STRIPE_WEBHOOK_SECRET"])
  : mockPayments;
