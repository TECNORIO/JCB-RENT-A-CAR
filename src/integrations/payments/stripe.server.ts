import { createHmac, timingSafeEqual } from "node:crypto";
import type { CreatePaymentInput, PaymentIntentInfo, PaymentsAdapter, WebhookEvent } from "./types";

// Stripe por API REST (sem SDK). Métodos PT: cartão, MB WAY e Multibanco via automatic_payment_methods
// (ativar no Dashboard). A caução é um PaymentIntent com capture_method=manual (só cartão).
const API = "https://api.stripe.com/v1";

type Intent = {
  id: string;
  status: string;
  amount: number;
  amount_received?: number;
  client_secret?: string | null;
  metadata?: Record<string, string>;
};

function mapStatus(s: string): PaymentIntentInfo["status"] {
  switch (s) {
    case "succeeded":
      return "pago";
    case "requires_capture":
      return "autorizado";
    case "canceled":
      return "cancelado";
    case "processing":
    case "requires_payment_method":
    case "requires_confirmation":
    case "requires_action":
      return "pendente";
    default:
      return "pendente";
  }
}

function form(obj: Record<string, string | number | boolean | undefined>): string {
  return Object.entries(obj)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
}

export function createStripePayments(
  secretKey: string,
  webhookSecret: string | undefined,
): PaymentsAdapter {
  async function call(
    path: string,
    body: Record<string, string | number | boolean | undefined>,
    idempotencyKey?: string,
  ): Promise<Intent> {
    const res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: form(body),
    });
    const data = (await res.json()) as Intent & { error?: { message: string } };
    if (!res.ok) throw new Error(`stripe: ${data.error?.message ?? res.status}`);
    return data;
  }
  const toInfo = (i: Intent): PaymentIntentInfo => ({
    id: i.id,
    status: mapStatus(i.status),
    amountCents: i.amount,
    clientSecret: i.client_secret ?? null,
  });
  const meta = (m: Record<string, string> | undefined) =>
    Object.fromEntries(Object.entries(m ?? {}).map(([k, v]) => [`metadata[${k}]`, v]));

  return {
    provider: "stripe",
    async createPayment(input: CreatePaymentInput) {
      return toInfo(
        await call(
          "/payment_intents",
          {
            amount: input.amountCents,
            currency: "eur",
            description: input.description,
            receipt_email: input.customerEmail,
            "automatic_payment_methods[enabled]": true,
            ...meta({ ...input.metadata, booking_ref: input.bookingRef, kind: "pagamento" }),
          },
          input.idempotencyKey,
        ),
      );
    },
    async holdDeposit(input: CreatePaymentInput) {
      return toInfo(
        await call(
          "/payment_intents",
          {
            amount: input.amountCents,
            currency: "eur",
            description: input.description,
            capture_method: "manual",
            "payment_method_types[0]": "card",
            ...meta({ ...input.metadata, booking_ref: input.bookingRef, kind: "caucao" }),
          },
          input.idempotencyKey,
        ),
      );
    },
    async captureDeposit(intentId, amountCents) {
      return toInfo(
        await call(`/payment_intents/${intentId}/capture`, { amount_to_capture: amountCents }),
      );
    },
    async releaseDeposit(intentId) {
      return toInfo(await call(`/payment_intents/${intentId}/cancel`, {}));
    },
    async refundPayment(intentId, amountCents) {
      await call("/refunds", { payment_intent: intentId, amount: amountCents });
      const res = await fetch(`${API}/payment_intents/${intentId}`, {
        headers: { Authorization: `Bearer ${secretKey}` },
      });
      const i = (await res.json()) as Intent;
      return { ...toInfo(i), status: "reembolsado" };
    },
    async parseWebhook(rawBody, signature): Promise<WebhookEvent | null> {
      if (!webhookSecret || !signature) return null;
      const parts = Object.fromEntries(
        signature.split(",").map((p) => p.split("=") as [string, string]),
      );
      const ts = parts["t"];
      const v1 = parts["v1"];
      if (!ts || !v1) return null;
      if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return null; // tolerância 5 min
      const expected = createHmac("sha256", webhookSecret).update(`${ts}.${rawBody}`).digest("hex");
      const a = Buffer.from(expected);
      const b = Buffer.from(v1);
      if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
      const ev = JSON.parse(rawBody) as {
        id: string;
        type: string;
        data: { object: Intent & { payment_intent?: string } };
      };
      const obj = ev.data.object;
      const intentId = ev.type.startsWith("charge.") ? (obj.payment_intent ?? null) : obj.id;
      return {
        id: ev.id,
        type: ev.type,
        intentId,
        amountCents: obj.amount ?? null,
        metadata: obj.metadata ?? {},
      };
    },
  };
}
