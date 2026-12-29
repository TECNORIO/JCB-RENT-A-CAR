import { defineConfig } from "@playwright/test";

// Corre contra a build de produção (bun run build) com DATABASE_URL apontada à base local
// (scripts/db-local.sh reset). Em CI: PLAYWRIGHT_BASE_URL aponta ao servidor já arrancado.
const baseURL = process.env["PLAYWRIGHT_BASE_URL"] ?? "http://127.0.0.1:3133";

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL,
    viewport: { width: 375, height: 812 },
    locale: "pt-PT",
    timezoneId: "Europe/Lisbon",
  },
  webServer: process.env["PLAYWRIGHT_BASE_URL"]
    ? undefined
    : {
        command: "bun .output/server/index.mjs",
        url: baseURL,
        reuseExistingServer: true,
        env: {
          PORT: "3133",
          HOST: "127.0.0.1",
          DATABASE_URL:
            process.env["DATABASE_URL"] ?? "postgres://postgres:postgres@127.0.0.1:5433/jcb",
          VITE_SUPABASE_URL: process.env["VITE_SUPABASE_URL"] ?? "http://localhost:54321",
          VITE_SUPABASE_PUBLISHABLE_KEY:
            process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "sb_publishable_test",
        },
      },
});
