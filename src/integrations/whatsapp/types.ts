// Mensagens WhatsApp Business — fornecedor previsto: 360dialog.
export interface WhatsAppTemplateMessage {
  /** Formato internacional, ex.: +351910242448 */
  to: string;
  template: string;
  language: "pt_PT" | "en" | "es";
  variables: string[];
}
export interface WhatsAppResult {
  id: string;
  status: "aceite" | "falhada";
}

export interface WhatsAppAdapter {
  sendTemplate(message: WhatsAppTemplateMessage): Promise<WhatsAppResult>;
  /** Só permitido até 24 h após a última mensagem do cliente. */
  sendText(to: string, text: string): Promise<WhatsAppResult>;
}
