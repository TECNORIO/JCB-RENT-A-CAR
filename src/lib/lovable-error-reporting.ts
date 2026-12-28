// Stub: substituía o envio de erros para o Lovable. Tarefa 0 do backlog: trocar por Sentry
// e renomear para src/lib/error-reporting.ts.
export function reportLovableError(error: unknown, context?: Record<string, unknown>): void {
  if (typeof console !== "undefined") console.error("[erro]", error, context ?? "");
}
