import { mockEmail } from "./mock.server";
import { createResendEmail } from "./resend.server";
import type { EmailAdapter } from "./types";

// Apenas servidor. Com RESEND_API_KEY definida usa o Resend; caso contrário simula.
const apiKey = process.env["RESEND_API_KEY"];
export const EMAIL_FROM = process.env["EMAIL_FROM"] ?? "JCB Rent a Car <geral@jcbrentacar.com>";
export const EMAIL_OWNER = process.env["EMAIL_OWNER"] ?? "geral@jcbrentacar.com";
export const email: EmailAdapter = apiKey ? createResendEmail(apiKey, EMAIL_FROM) : mockEmail;
