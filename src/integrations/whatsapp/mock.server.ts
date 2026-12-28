import type { WhatsAppAdapter } from "./types";

/** Simulação: nenhuma mensagem é enviada. */
export const mockWhatsApp: WhatsAppAdapter = {
  async sendTemplate() {
    return { id: `mock_wa_${crypto.randomUUID()}`, status: "aceite" };
  },
  async sendText() {
    return { id: `mock_wa_${crypto.randomUUID()}`, status: "aceite" };
  },
};
