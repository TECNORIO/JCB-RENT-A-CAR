// Faturação — API de um programa certificado pela Autoridade Tributária (fornecedor a definir).
export interface InvoiceLine {
  description: string;
  quantity: number;
  unitPriceCents: number;
  vatRate: number;
}
export interface InvoiceInput {
  bookingRef: string;
  customer: { name: string; nif: string; address: string; email: string };
  lines: InvoiceLine[];
  idempotencyKey: string;
}
export interface Invoice {
  id: string;
  number: string;
  /** Código único de documento atribuído via AT; null em simulação. */
  atcud: string | null;
  pdfUrl: string | null;
}

export interface InvoicingAdapter {
  issueInvoice(input: InvoiceInput): Promise<Invoice>;
  issueCreditNote(invoiceId: string, reason: string): Promise<Invoice>;
}
