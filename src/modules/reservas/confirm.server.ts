// Confirmação da reserva (servidor): viatura, linhas do orçamento, pontos, notificações.
// Chamada pelo webhook da Stripe (pagamento/caução) ou pela simulação em dev. Idempotente.
import { t } from "@/i18n";
import { sql } from "@/lib/db.server";
import type { Quote } from "./quote";

export async function confirmBooking(
  bookingId: string,
): Promise<{ ref: string; vehicleId: string | null; already: boolean }> {
  const db = sql();
  const [b] = await db<
    Array<{
      id: string;
      ref: string;
      status: string;
      vehicle_id: string | null;
      ai_notes: { quote?: Quote } | null;
      customer_id: string | null;
      total: string;
    }>
  >`
    select id, ref, status, vehicle_id, ai_notes, customer_id, total from core.bookings where id = ${bookingId}::uuid`;
  if (!b) throw new Error("reserva_inexistente");
  if (b.status === "confirmada" || b.status === "em_curso" || b.status === "concluida") {
    return { ref: b.ref, vehicleId: b.vehicle_id, already: true };
  }
  if (b.status !== "pendente_pagamento") throw new Error(`estado_invalido:${b.status}`);

  const result = await db.begin(async (tx) => {
    await tx`update core.bookings set status = 'confirmada', updated_at = now() where id = ${bookingId}::uuid`;
    const av = await tx<
      Array<{ assign_vehicle: string }>
    >`select core.assign_vehicle(${bookingId}::uuid)`;
    const vehicleId = av[0]?.assign_vehicle ?? null;
    const quote = b.ai_notes?.quote;
    if (quote) {
      await tx`delete from core.booking_items where booking_id = ${bookingId}::uuid`;
      for (const l of quote.lines) {
        await tx`insert into core.booking_items (booking_id, kind, description, qty, unit_price, total, recommended)
                 values (${bookingId}::uuid, ${l.kind}, ${l.description}, ${l.qty}, ${l.unitPrice}, ${l.total}, false)`;
      }
      if (b.customer_id && quote.pointsEarned > 0) {
        await tx`insert into core.points_ledger (customer_id, booking_id, kind, points, expires_at)
                 values (${b.customer_id}::uuid, ${bookingId}::uuid, 'ganho', ${quote.pointsEarned}, now() + interval '24 months')`;
      }
      if (b.customer_id && quote.pointsUsed > 0) {
        await tx`insert into core.points_ledger (customer_id, booking_id, kind, points)
                 values (${b.customer_id}::uuid, ${bookingId}::uuid, 'resgate', ${-quote.pointsUsed})`;
      }
      if (b.customer_id) {
        await tx`update core.customers c set points_balance = (select coalesce(sum(points),0) from core.points_ledger l where l.customer_id = c.id) where c.id = ${b.customer_id}::uuid`;
      }
    }
    return vehicleId;
  });

  // Notificação (e-mail; WhatsApp entra na tarefa 15). Falhas não desfazem a confirmação.
  try {
    if (b.customer_id) {
      const [c] = await db<
        Array<{ email: string; full_name: string }>
      >`select email, full_name from core.customers where id = ${b.customer_id}::uuid`;
      if (c) {
        const { email } = await import("@/integrations/email/index.server");
        await email.send({
          to: c.email,
          subject: t.confirmEmail.subject(b.ref),
          text: t.confirmEmail.body(c.full_name, b.ref, Number(b.total)),
          idempotencyKey: `confirm-${b.id}`,
        });
      }
    }
  } catch (e) {
    console.error("[confirmBooking] notificação falhou", e);
  }
  return { ref: b.ref, vehicleId: result, already: false };
}

/** Webhook: atualiza o pagamento e confirma a reserva quando o intent certo fica pago/autorizado. */
export async function applyPaymentEvent(ev: {
  type: string;
  intentId: string | null;
  amountCents: number | null;
}): Promise<string> {
  if (!ev.intentId) return "ignorado";
  const db = sql();
  const [p] = await db<Array<{ id: string; booking_id: string; kind: string; status: string }>>`
    select id, booking_id, kind, status from core.payments where provider_ref = ${ev.intentId}`;
  if (!p) return "desconhecido";
  const map: Record<string, string | undefined> = {
    "payment_intent.succeeded": "capturado",
    "payment_intent.amount_capturable_updated": "autorizado",
    "payment_intent.payment_failed": "falhado",
    "payment_intent.canceled": "cancelado",
    "charge.refunded": "reembolsado",
  };
  const next = map[ev.type];
  if (!next) return "ignorado";
  await db`update core.payments set status = ${next}::core.payment_status, updated_at = now() where id = ${p.id}::uuid`;
  // Confirma quando: pagamento online capturado, ou (só balcão) caução autorizada
  if (
    (p.kind === "pagamento" && next === "capturado") ||
    (p.kind === "caucao" && next === "autorizado")
  ) {
    const [b] = await db<
      Array<{ status: string; payment_mode: string | null }>
    >`select status, payment_mode from core.bookings where id = ${p.booking_id}::uuid`;
    const needsOnline = b?.payment_mode !== "balcao_total";
    if (b?.status === "pendente_pagamento" && (p.kind === "pagamento" || !needsOnline)) {
      await confirmBooking(p.booking_id);
      return "confirmada";
    }
  }
  return next;
}
