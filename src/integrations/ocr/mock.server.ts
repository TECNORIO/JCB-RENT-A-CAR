import type { OcrAdapter } from "./types";

/** Simulação: não lê a imagem; devolve campos vazios e avisa. Serve para testar o fluxo. */
export const mockOcr: OcrAdapter = {
  async extract({ kind }) {
    return {
      provider: "mock",
      modelVersion: "0",
      fields: {},
      confidence: 0,
      warnings: [`OCR simulado (${kind}): preencha os campos manualmente.`],
    };
  },
};
