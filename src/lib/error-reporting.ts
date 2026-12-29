// Reporte de erros do front-end. Com VITE_SENTRY_DSN definido envia para o Sentry
// (via endpoint envelope, sem SDK); caso contrário regista na consola.
export function reportError(error: unknown, context?: Record<string, unknown>): void {
  const dsn = import.meta.env["VITE_SENTRY_DSN"] as string | undefined;
  if (typeof console !== "undefined") console.error("[erro]", error, context ?? "");
  if (!dsn || typeof fetch === "undefined") return;
  try {
    const u = new URL(dsn);
    const projectId = u.pathname.replace(/^\//, "");
    const endpoint = `${u.protocol}//${u.host}/api/${projectId}/envelope/?sentry_key=${u.username}&sentry_version=7`;
    const err = error instanceof Error ? error : new Error(String(error));
    const event = {
      event_id: crypto.randomUUID().replace(/-/g, ""),
      timestamp: new Date().toISOString(),
      platform: "javascript",
      level: "error",
      exception: { values: [{ type: err.name, value: err.message, stacktrace: undefined }] },
      extra: { ...context, stack: err.stack },
      tags: { app: "jcb-rent-a-car" },
    };
    const envelope = `${JSON.stringify({ event_id: event.event_id, sent_at: event.timestamp })}\n${JSON.stringify({ type: "event" })}\n${JSON.stringify(event)}`;
    void fetch(endpoint, { method: "POST", body: envelope, keepalive: true });
  } catch {
    /* nunca deixar o reporte de erros rebentar a app */
  }
}
