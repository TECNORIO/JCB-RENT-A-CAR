// Jobs agendados (chamados por pg_cron + pg_net ou manualmente por um operador).
export async function runJob(
  name: string,
): Promise<{ ok: boolean; job: string; result?: unknown; error?: string }> {
  const { sql } = await import("@/lib/db.server");
  const db = sql();
  try {
    switch (name) {
      case "purge-documents": {
        const n =
          (await db<Array<{ n: number }>>`select core.purge_expired_documents() as n`)[0]?.n ?? 0;
        const rows = await db<
          Array<{ storage_path: string }>
        >`select storage_path from core.customer_documents where status = 'eliminado' and storage_path <> ''`;
        const { deleteFile } = await import("@/integrations/storage/index.server");
        for (const r of rows) {
          await deleteFile(r.storage_path).catch(() => undefined);
          await db`update core.customer_documents set storage_path = '' where storage_path = ${r.storage_path}`;
        }
        return { ok: true, job: name, result: { marcados: n, apagados: rows.length } };
      }
      case "expire-points": {
        const n = (await db<Array<{ n: number }>>`select core.expire_points() as n`)[0]?.n ?? 0;
        return { ok: true, job: name, result: { expirados: n } };
      }
      case "expire-pending": {
        const rows = await db`update core.bookings set status = 'cancelada', updated_at = now()
          where status = 'pendente_pagamento' and updated_at < now() - interval '30 minutes' returning id`;
        return { ok: true, job: name, result: { canceladas: rows.length } };
      }
      default:
        return { ok: false, job: name, error: "job_desconhecido" };
    }
  } catch (e) {
    return { ok: false, job: name, error: e instanceof Error ? e.message : String(e) };
  }
}
