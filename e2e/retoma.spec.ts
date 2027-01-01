import { expect, test } from "@playwright/test";
import postgres from "postgres";

const DB = process.env["DATABASE_URL"] ?? "postgres://postgres:postgres@127.0.0.1:5433/jcb";

test("rascunho com cobertura e extras é retomado por link no passo 2", async ({ page }) => {
  const p = new Date();
  p.setDate(p.getDate() + 12);
  const d = new Date(p);
  d.setDate(d.getDate() + 3);
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  await page.goto(
    `/reserva?lev=balcao&dev=balcao&levData=${iso(p)}T10:00&devData=${iso(d)}T10:00&idade=30&carta=5&tipo=ligeiro`,
  );
  await page
    .locator("article", { hasText: "Grupo L-B" })
    .first()
    .getByRole("button", { name: /escolher/i })
    .click();
  await page.getByRole("button", { name: /Proteção Plus/ }).click();
  await page.getByRole("button", { name: /adicionar gps/i }).click();
  await page.getByRole("button", { name: /^continuar$/i }).click();
  await expect(page.getByLabel("Nome completo")).toBeVisible();

  const sql = postgres(DB, { prepare: false });
  let rows: Array<{ id: string; token: string }> = [];
  for (let i = 0; i < 20 && rows.length === 0; i++) {
    rows = await sql<Array<{ id: string; token: string }>>`
      select id, resume_token as token from core.bookings where status = 'rascunho' and (ai_notes->>'step')::int >= 2 and total = 131.10 order by updated_at desc limit 1`;
    if (rows.length === 0) await new Promise((r) => setTimeout(r, 250));
  }
  expect(rows).toHaveLength(1);
  await page.goto(`/reserva/retomar/${rows[0]!.token}`);
  await expect(page).toHaveURL(/\/reserva\?/);
  await expect(page.getByRole("heading", { name: /Pacotes de proteção/ })).toBeVisible();
  await expect(page.getByText("138,00 €").first()).toBeVisible();
  await sql`delete from core.bookings where id = ${rows[0]!.id}::uuid`;
  await sql.end();
});
