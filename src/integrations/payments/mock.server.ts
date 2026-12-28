import type { PaymentsAdapter } from "./types";

/** Simulação: não contacta a Stripe nem cobra qualquer valor. */
export const mockPayments: PaymentsAdapter = {
  async createPayment({ amountCents }) {
    return { id: `mock_pay_${crypto.randomUUID()}`, status: "pendente", amountCents };
  },
  async refundPayment(id, amountCents) {
    return { id, status: "reembolsado", amountCents };
  },
  async holdDeposit({ amountCents }) {
    return { id: `mock_hold_${crypto.randomUUID()}`, status: "autorizada", amountCents };
  },
  async captureDeposit(id, amountCents) {
    return { id, status: "capturada", amountCents };
  },
  async releaseDeposit(id) {
    return { id, status: "libertada", amountCents: 0 };
  },
};
