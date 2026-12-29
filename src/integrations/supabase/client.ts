import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Cliente Supabase do browser (chave publishable, sujeito a RLS).
// No SSR usa SUPABASE_URL interno (rede Docker) quando definido.
function createSupabaseClient() {
  const isServer = typeof window === "undefined";
  const url =
    (isServer ? process.env["SUPABASE_URL"] : undefined) ||
    import.meta.env["VITE_SUPABASE_URL"] ||
    process.env["VITE_SUPABASE_URL"];
  const key =
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
    process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!url || !key) {
    const message =
      "Faltam as variáveis VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY (ver .env.example).";
    console.error(`[Supabase] ${message}`);
    throw new Error(message);
  }

  return createClient<Database>(url, key, {
    auth: {
      persistSession: !isServer,
      autoRefreshToken: !isServer,
      detectSessionInUrl: !isServer,
    },
  });
}

let _supabase: ReturnType<typeof createSupabaseClient> | undefined;

// Uso: import { supabase } from "@/integrations/supabase/client";
export const supabase = new Proxy({} as ReturnType<typeof createSupabaseClient>, {
  get(_, prop, receiver) {
    if (!_supabase) _supabase = createSupabaseClient();
    return Reflect.get(_supabase, prop, receiver);
  },
});
