// Pagamentos — fornecedor previsto: Stripe. Valores sempre em cêntimos de euro.
export type PaymentMethodKind = "cartao" | "mbway" | "multibanco";
export type PaymentStatus = "pendente" | "pago" | "falhado" | "reembolsado";

export interface CreatePaymentInput {
  bookingRef: string;
  amountCents: number;
  method: PaymentMethodKind;
  customerEmail: string;
  /** Evita cobranças duplicadas em repetições do mesmo pedido. */
  idempotencyKey: string;
}
export interface Payment {
  id: string;
  status: PaymentStatus;
  amountCents: number;
}
/** Pré-autorização da caução em cartão de crédito. */
export interface DepositHold {
  id: string;
  status: "autorizada" | "capturada" | "libertada";
  amountCents: number;
}

export interface PaymentsAdapter {
  createPayment(input: CreatePaymentInput): Promise<Payment>;
  refundPayment(paymentId: string, amountCents: number): Promise<Payment>;
  holdDeposit(input: Omit<CreatePaymentInput, "method">): Promise<DepositHold>;
  captureDeposit(holdId: string, amountCents: number): Promise<DepositHold>;
  releaseDeposit(holdId: string): Promise<DepositHold>;
}
