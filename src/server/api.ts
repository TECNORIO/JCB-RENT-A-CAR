// Rotas de API fora do router do site: webhooks de fornecedores e jobs agendados (pg_cron → pg_net).
// Intercetadas em src/server.ts antes da entrada SSR.
export async function handleApi(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/")) return null;

  if (url.pathname === "/api/webhooks/stripe" && request.method === "POST") {
    const raw = await request.text();
    const { payments } = await import("@/integrations/payments/index.server");
    const ev = await payments.parseWebhook(raw, request.headers.get("stripe-signature"));
    if (!ev) return Response.json({ ok: false, error: "assinatura_invalida" }, { status: 400 });
    const { applyPaymentEvent } = await import("@/modules/reservas/confirm.server");
    const outcome = await applyPaymentEvent(ev);
    return Response.json({ ok: true, outcome });
  }

  if (url.pathname.startsWith("/api/jobs/") && request.method === "POST") {
    const { authenticateCronRequest } = await import("@/integrations/supabase/cron-auth");
    const denied = await authenticateCronRequest(request);
    if (denied) return denied;
    const name = url.pathname.slice("/api/jobs/".length);
    const { runJob } = await import("./jobs");
    return Response.json(await runJob(name));
  }

  return Response.json({ ok: false, error: "nao_encontrado" }, { status: 404 });
}
