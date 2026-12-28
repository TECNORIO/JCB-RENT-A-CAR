// Assinatura digital de contratos — fornecedor previsto: DocuSeal.
export type SignatureStatus = "enviado" | "assinado" | "recusado" | "expirado";

export interface SignatureRequestInput {
  contractId: string;
  templateId: string;
  signer: { name: string; email: string };
  fields: Record<string, string>;
}
export interface SignatureRequest {
  id: string;
  status: SignatureStatus;
  signingUrl: string | null;
}

export interface SignatureAdapter {
  requestSignature(input: SignatureRequestInput): Promise<SignatureRequest>;
  getStatus(requestId: string): Promise<SignatureStatus>;
  /** Devolve null enquanto o contrato não estiver assinado. */
  downloadSignedPdf(requestId: string): Promise<Uint8Array | null>;
}
