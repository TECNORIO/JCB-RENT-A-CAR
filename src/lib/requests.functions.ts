import { createServerFn } from "@tanstack/react-start";
import { t } from "@/i18n";
import { describeRequest, requestSchema } from "@/modules/pedidos/schema";

/** Formulário público: guarda sempre o pedido e avisa a JCB por e-mail. */
export const submitRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => requestSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const id = crypto.randomUUID();
    const details = describeRequest(data);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .schema("core")
      .from("contact_requests")
      .insert({
        id,
        kind: data.kind,
        name: data.nome,
        email: data.email,
        phone: data.telefone || null,
        message: data.mensagem || null,
        details,
      });
    if (error) {
      console.error("contact_requests insert failed:", error.code);
      return { ok: false };
    }
    if (data.empresa_site) return { ok: true };

    const lines = [
      `${t.forms.name}: ${data.nome}`,
      `${t.forms.email}: ${data.email}`,
      ...(data.telefone ? [`${t.forms.phone}: ${data.telefone}`] : []),
      ...Object.entries(details).map(([k, v]) => `${k}: ${v}`),
      ...(data.mensagem ? ["", data.mensagem] : []),
    ];
    const { email, EMAIL_OWNER } = await import("@/integrations/email/index.server");
    await email.send({
      to: EMAIL_OWNER,
      subject: t.requests.emailSubject(t.requests.kinds[data.kind]),
      text: lines.join("\n"),
      replyTo: data.email,
      idempotencyKey: `contact-request-${id}`,
    });
    return { ok: true };
  });
