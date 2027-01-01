import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createStripePayments } from "./stripe.server";

const secret = "whsec_teste";
const adapter = createStripePayments("sk_test_x", secret);

function sign(body: string, ts = Math.floor(Date.now() / 1000)) {
  const v1 = createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
  return `t=${ts},v1=${v1}`;
}

describe("webhook Stripe", () => {
  const body = JSON.stringify({
    id: "evt_1",
    type: "payment_intent.succeeded",
    data: {
      object: { id: "pi_1", amount: 13110, status: "succeeded", metadata: { booking: "x" } },
    },
  });

  it("aceita assinatura válida e extrai o intent", async () => {
    const ev = await adapter.parseWebhook(body, sign(body));
    expect(ev).toMatchObject({
      id: "evt_1",
      type: "payment_intent.succeeded",
      intentId: "pi_1",
      amountCents: 13110,
    });
  });

  it("rejeita assinatura errada", async () => {
    expect(
      await adapter.parseWebhook(body, `t=${Math.floor(Date.now() / 1000)},v1=${"0".repeat(64)}`),
    ).toBeNull();
  });

  it("rejeita carimbo temporal com mais de 5 minutos", async () => {
    expect(
      await adapter.parseWebhook(body, sign(body, Math.floor(Date.now() / 1000) - 600)),
    ).toBeNull();
  });

  it("em eventos charge.* usa o payment_intent", async () => {
    const b = JSON.stringify({
      id: "evt_2",
      type: "charge.refunded",
      data: { object: { id: "ch_1", amount: 100, payment_intent: "pi_9" } },
    });
    expect((await adapter.parseWebhook(b, sign(b)))?.intentId).toBe("pi_9");
  });
});
