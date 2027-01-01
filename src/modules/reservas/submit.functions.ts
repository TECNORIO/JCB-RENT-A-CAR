// Passo 4: submeter a reserva — recalcula o orçamento, cria os pagamentos (Stripe) e deixa a reserva
// em pendente_pagamento até o webhook confirmar. Em dev (sem Stripe) simulatePayment conclui o fluxo.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { defaultStation } from "@/modules/locais/stations.functions";
import { draftInputSchema } from "./booking.functions";

const MODE_DB = { online: "online_total", misto: "online_50", balcao: "balcao_total" } as const;

export const submitInputSchema = draftInputSchema.extend({
  draftId: z.string().uuid(),
  customer: draftInputSchema.shape.customer.unwrap(),
  paymentMethod: z.enum(["cartao", "mbway", "multibanco"]).default("cartao"),
  acceptTerms: z.literal(true),
  hasCreditCard: z.literal(true),
});
export type SubmitInput = z.infer<typeof submitInputSchema>;

export interface SubmitResult {
  bookingId: string;
  ref: string;
  provider: "mock" | "stripe";
  payment: { clientSecret: string | null; amountCents: number } | null;
  deposit: { clientSecret: string | null; amountCents: number } | null;
  total: number;
  payNow: number;
}

export const submitBooking = createServerFn({ method: "POST" })
  .validator((raw: unknown) => submitInputSchema.parse(raw))
  .handler(async ({ data }): Promise<SubmitResult> => {
    const { hasDatabase } = await import("@/lib/db.server");
    if (!hasDatabase()) throw new Error("sem_base_de_dados");
    const { saveDraft } = await import("./booking.functions");
    // Regrava o rascunho (garante cliente ligado e orçamento oficial mais recente)
    const saved = await saveDraft({ data: { ...data, step: 3, sendResumeEmail: false } });
    const quote = saved.quote;
    const { sql } = await import("@/lib/db.server");
    const { payments } = await import("@/integrations/payments/index.server");
    const db = sql();
    const [b] = await db<
      Array<{ id: string; ref: string; status: string }>
    >`select id, ref, status from core.bookings where id = ${data.draftId}::uuid`;
    if (!b) throw new Error("rascunho_inexistente");
    if (b.status !== "rascunho" && b.status !== "pendente_pagamento")
      throw new Error(`estado_invalido:${b.status}`);
    void defaultStation;

    const payNowCents = Math.round(quote.payNow * 100);
    const depositCents = Math.round(quote.deposit * 100);
    const base = { bookingRef: b.ref, customerEmail: data.customer.email };

    let payment: SubmitResult["payment"] = null;
    if (payNowCents > 0) {
      const pi = await payments.createPayment({
        ...base,
        amountCents: payNowCents,
        description: `Reserva ${b.ref} — JCB Rent a Car`,
        idempotencyKey: `pay-${b.id}-${payNowCents}`,
        metadata: { booking_id: b.id },
      });
      await db`insert into core.payments (booking_id, kind, status, amount, provider, provider_ref, method)
               values (${b.id}::uuid, 'pagamento', 'pendente', ${quote.payNow}, ${payments.provider}, ${pi.id}, ${data.paymentMethod})
               on conflict (provider_ref) do nothing`;
      payment = { clientSecret: pi.clientSecret, amountCents: payNowCents };
    }
    let deposit: SubmitResult["deposit"] = null;
    if (depositCents > 0) {
      const hold = await payments.holdDeposit({
        ...base,
        amountCents: depositCents,
        description: `Caução reserva ${b.ref} — JCB Rent a Car`,
        idempotencyKey: `dep-${b.id}-${depositCents}`,
        metadata: { booking_id: b.id },
      });
      await db`insert into core.payments (booking_id, kind, status, amount, provider, provider_ref, method)
               values (${b.id}::uuid, 'caucao', 'pendente', ${quote.deposit}, ${payments.provider}, ${hold.id}, 'cartao')
               on conflict (provider_ref) do nothing`;
      deposit = { clientSecret: hold.clientSecret, amountCents: depositCents };
    }
    await db`update core.bookings set status = 'pendente_pagamento', payment_mode = ${MODE_DB[data.paymentMode]}::core.payment_mode,
             ai_notes = ai_notes || ${db.json({ quote, paymentMethod: data.paymentMethod })}, updated_at = now()
             where id = ${b.id}::uuid`;
    return {
      bookingId: b.id,
      ref: b.ref,
      provider: payments.provider,
      payment,
      deposit,
      total: quote.total,
      payNow: quote.payNow,
    };
  });

/** Só em simulação (sem STRIPE_SECRET_KEY): marca os pagamentos como concluídos e confirma a reserva. */
export const simulatePayment = createServerFn({ method: "POST" })
  .validator((raw: unknown) => z.object({ bookingId: z.string().uuid() }).parse(raw))
  .handler(async ({ data }) => {
    const { payments } = await import("@/integrations/payments/index.server");
    if (payments.provider !== "mock") throw new Error("simulacao_indisponivel");
    const { sql } = await import("@/lib/db.server");
    const db = sql();
    const rows = await db<
      Array<{ provider_ref: string; kind: string }>
    >`select provider_ref, kind from core.payments where booking_id = ${data.bookingId}::uuid`;
    const { applyPaymentEvent } = await import("./confirm.server");
    let outcome = "ignorado";
    for (const r of rows) {
      outcome = await applyPaymentEvent({
        type:
          r.kind === "caucao"
            ? "payment_intent.amount_capturable_updated"
            : "payment_intent.succeeded",
        intentId: r.provider_ref,
        amountCents: null,
      });
    }
    const [b] = await db<
      Array<{ ref: string; status: string; vehicle_id: string | null }>
    >`select ref, status, vehicle_id from core.bookings where id = ${data.bookingId}::uuid`;
    return { outcome, ref: b?.ref, status: b?.status, vehicleId: b?.vehicle_id };
  });

/** Estado atual da reserva (para a página de confirmação). */
export const getBookingStatus = createServerFn({ method: "GET" })
  .validator((raw: unknown) => z.object({ ref: z.string().min(4).max(16) }).parse(raw))
  .handler(async ({ data }) => {
    const { hasDatabase } = await import("@/lib/db.server");
    if (!hasDatabase()) return null;
    const { sql } = await import("@/lib/db.server");
    const [b] = await sql()<
      Array<{
        ref: string;
        status: string;
        total: string;
        vehicle: string | null;
        pickup: string;
        contract_status: string | null;
      }>
    >`
      select b.ref, b.status, b.total, (v.make || ' ' || v.model || ' · ' || v.plate) as vehicle, lower(b.period) as pickup,
             (select status from core.contracts c where c.booking_id = b.id order by created_at desc limit 1) as contract_status
      from core.bookings b left join core.vehicles v on v.id = b.vehicle_id where b.ref = ${data.ref}`;
    return b ?? null;
  });
