// E-mail transacional — fornecedor previsto: Resend (alternativa: Brevo).
export interface EmailMessage {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  /** Evita envios duplicados em retentativas. */
  idempotencyKey?: string;
}
export interface EmailResult {
  id: string;
  status: "aceite" | "falhada";
}
export interface EmailAdapter {
  send(message: EmailMessage): Promise<EmailResult>;
}
