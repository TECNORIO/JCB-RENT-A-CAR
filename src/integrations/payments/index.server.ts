import { mockPayments } from "./mock.server";
import type { PaymentsAdapter } from "./types";

// Apenas servidor. Trocar aqui a simulação pela implementação real.
export const payments: PaymentsAdapter = mockPayments;
