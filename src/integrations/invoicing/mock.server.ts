import type { InvoicingAdapter } from "./types";

/** Simulação: os documentos devolvidos NÃO têm validade fiscal. */
export const mockInvoicing: InvoicingAdapter = {
  async issueInvoice() {
    return {
      id: `mock_inv_${crypto.randomUUID()}`,
      number: "SIMULACAO",
      atcud: null,
      pdfUrl: null,
    };
  },
  async issueCreditNote() {
    return { id: `mock_cn_${crypto.randomUUID()}`, number: "SIMULACAO", atcud: null, pdfUrl: null };
  },
};
