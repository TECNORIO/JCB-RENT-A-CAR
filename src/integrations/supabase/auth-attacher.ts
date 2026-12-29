// Middleware de cliente: anexa o token da sessão Supabase às chamadas de funções de servidor.
import { createMiddleware } from "@tanstack/react-start";

// Registado como `functionMiddleware` global em `src/start.ts`; sem ele o browser nunca
// envia o bearer token nas RPCs. Sem Supabase configurado (dev de UI, pesquisa pública)
// as chamadas seguem anónimas em vez de falhar.
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    let token: string | undefined;
    try {
      const { supabase } = await import("./client");
      const { data } = await supabase.auth.getSession();
      token = data.session?.access_token;
    } catch {
      token = undefined;
    }
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  },
);
