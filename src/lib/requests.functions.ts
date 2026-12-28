import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { t } from "@/i18n";
import { describeRequest, requestSchema } from "@/modules/pedidos/schema";

/** Formulário público: guarda sempre o pedido e avisa o proprietário do projeto. */
export const submitRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => requestSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const id = crypto.randomUUID();
    const details = describeRequest(data);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_requests").insert({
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
    await notifyOwner(
      {
        subject: t.requests.emailSubject(t.requests.kinds[data.kind]),
        text: lines.join("\n"),
        replyTo: data.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-request-${id}` },
    );
    return { ok: true };
  });
