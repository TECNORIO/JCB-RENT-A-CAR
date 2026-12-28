import type { SignatureAdapter } from "./types";

/** Simulação: nenhum contrato é enviado para assinatura. */
export const mockSignature: SignatureAdapter = {
  async requestSignature() {
    return { id: `mock_sig_${crypto.randomUUID()}`, status: "enviado", signingUrl: null };
  },
  async getStatus() {
    return "enviado";
  },
  async downloadSignedPdf() {
    return null;
  },
};
