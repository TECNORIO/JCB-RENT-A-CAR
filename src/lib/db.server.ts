// Ligação direta ao Postgres (Supabase) para código de SERVIDOR: funções de servidor e rotas de API.
// O browser nunca importa este ficheiro (sufixo .server.ts). Com DATABASE_URL ausente, os módulos
// que o usam devem cair para dados locais (desenvolvimento sem base de dados).
import postgres from "postgres";

let _sql: ReturnType<typeof postgres> | undefined;

export function hasDatabase(): boolean {
  return Boolean(process.env["DATABASE_URL"]);
}

export function sql(): ReturnType<typeof postgres> {
  if (!_sql) {
    const url = process.env["DATABASE_URL"];
    if (!url) throw new Error("DATABASE_URL em falta (ver .env.example).");
    _sql = postgres(url, {
      max: Number(process.env["DATABASE_POOL_MAX"] ?? 5),
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false, // compatível com o pooler do Supabase (transaction mode)
    });
  }
  return _sql;
}
