import { mockWhatsApp } from "./mock.server";
import type { WhatsAppAdapter } from "./types";

// Apenas servidor. Trocar aqui a simulação pela implementação real.
export const whatsapp: WhatsAppAdapter = mockWhatsApp;
