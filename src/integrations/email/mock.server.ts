import type { EmailAdapter } from "./types";

/** Simulação: regista no log, não envia. */
export const mockEmail: EmailAdapter = {
  async send(message) {
    console.info("[email:mock]", message.subject, "→", message.to);
    return { id: `mock_email_${crypto.randomUUID()}`, status: "aceite" };
  },
};
