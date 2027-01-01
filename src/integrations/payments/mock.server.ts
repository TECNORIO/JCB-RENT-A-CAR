import type { PaymentsAdapter } from "./types";

/** Simulação: não contacta a Stripe nem cobra; o pagamento é "concluído" por simulatePayment. */
export const mockPayments: PaymentsAdapter = {
  provider: "mock",
  async createPayment({ amountCents }) {
    const id = `mock_pi_${crypto.randomUUID()}`;
    return { id, status: "pendente", amountCents, clientSecret: `${id}_secret_mock` };
  },
  async holdDeposit({ amountCents }) {
    const id = `mock_hold_${crypto.randomUUID()}`;
    return { id, status: "pendente", amountCents, clientSecret: `${id}_secret_mock` };
  },
  async captureDeposit(id, amountCents) {
    return { id, status: "pago", amountCents, clientSecret: null };
  },
  async releaseDeposit(id) {
    return { id, status: "cancelado", amountCents: 0, clientSecret: null };
  },
  async refundPayment(id, amountCents) {
    return { id, status: "reembolsado", amountCents, clientSecret: null };
  },
  async parseWebhook() {
    return null;
  },
};
