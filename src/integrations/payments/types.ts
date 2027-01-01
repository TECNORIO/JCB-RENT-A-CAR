// Pagamentos — fornecedor: Stripe. Valores sempre em cêntimos de euro.
export type PaymentMethodKind = "cartao" | "mbway" | "multibanco";
export type PaymentStatus =
  "pendente" | "autorizado" | "pago" | "falhado" | "reembolsado" | "cancelado";

export interface CreatePaymentInput {
  bookingRef: string;
  amountCents: number;
  customerEmail: string;
  description: string;
  /** Evita cobranças duplicadas em repetições do mesmo pedido. */
  idempotencyKey: string;
  metadata?: Record<string, string>;
}
export interface PaymentIntentInfo {
  id: string;
  status: PaymentStatus;
  amountCents: number;
  /** Para o Payment Element no browser. */
  clientSecret: string | null;
}
export interface WebhookEvent {
  id: string;
  type: string; // payment_intent.succeeded, payment_intent.amount_capturable_updated, payment_intent.payment_failed, charge.refunded…
  intentId: string | null;
  amountCents: number | null;
  metadata: Record<string, string>;
}

export interface PaymentsAdapter {
  readonly provider: "mock" | "stripe";
  /** Cobrança (captura automática). */
  createPayment(input: CreatePaymentInput): Promise<PaymentIntentInfo>;
  /** Pré-autorização da caução em cartão (captura manual). */
  holdDeposit(input: CreatePaymentInput): Promise<PaymentIntentInfo>;
  captureDeposit(intentId: string, amountCents: number): Promise<PaymentIntentInfo>;
  releaseDeposit(intentId: string): Promise<PaymentIntentInfo>;
  refundPayment(intentId: string, amountCents: number): Promise<PaymentIntentInfo>;
  /** Valida a assinatura e normaliza o evento; null se inválido. */
  parseWebhook(rawBody: string, signature: string | null): Promise<WebhookEvent | null>;
}
