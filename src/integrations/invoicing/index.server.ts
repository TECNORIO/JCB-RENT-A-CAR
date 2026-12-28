import { mockInvoicing } from "./mock.server";
import type { InvoicingAdapter } from "./types";

// Apenas servidor. Trocar aqui a simulação pela implementação real.
export const invoicing: InvoicingAdapter = mockInvoicing;
