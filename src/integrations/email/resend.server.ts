import type { EmailAdapter } from "./types";

/** Implementação real via API HTTP do Resend (sem SDK para manter o bundle leve). */
export function createResendEmail(apiKey: string, from: string): EmailAdapter {
  return {
    async send(message) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          ...(message.idempotencyKey ? { "Idempotency-Key": message.idempotencyKey } : {}),
        },
        body: JSON.stringify({
          from,
          to: Array.isArray(message.to) ? message.to : [message.to],
          subject: message.subject,
          text: message.text,
          ...(message.html ? { html: message.html } : {}),
          ...(message.replyTo ? { reply_to: message.replyTo } : {}),
        }),
      });
      if (!res.ok) {
        console.error("[email:resend] falha", res.status, await res.text());
        return { id: "", status: "falhada" };
      }
      const data = (await res.json()) as { id?: string };
      return { id: data.id ?? "", status: "aceite" };
    },
  };
}
