import { expect, test } from "@playwright/test";
import postgres from "postgres";

const DB = process.env["DATABASE_URL"] ?? "postgres://postgres:postgres@127.0.0.1:5433/jcb";

function dates(daysFromNow: number, days: number) {
  const p = new Date();
  p.setDate(p.getDate() + daysFromNow);
  const d = new Date(p);
  d.setDate(d.getDate() + days);
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  return { lev: `${iso(p)}T10:00`, dev: `${iso(d)}T10:00` };
}

test("os 4 passos com orçamento do servidor, rascunho na base e retoma por link", async ({
  page,
}) => {
  const { lev, dev } = dates(6, 3);
  await page.goto(
    `/reserva?lev=balcao&dev=balcao&levData=${lev}&devData=${dev}&idade=30&carta=5&tipo=ligeiro`,
  );

  // Passo 1 → escolher o Económico (L-B: 34 €/dia × 3 = 102 €)
  const lb = page.locator("article", { hasText: "Grupo L-B" }).first();
  await expect(lb.getByText("102,00 €")).toBeVisible();
  await lb.getByRole("button", { name: /escolher/i }).click();

  // Passo 2 → Proteção Plus (8 €/dia, seed) + GPS (4 €/dia)
  await page.getByRole("button", { name: /Proteção Plus/ }).click();
  await page.getByRole("button", { name: /adicionar gps/i }).click();
  await page.getByRole("button", { name: /^continuar$/i }).click();

  // Passo 3 → dados
  await page.getByLabel("Nome completo").fill("Maria Teste");
  await page.getByLabel("E-mail").fill("maria.teste@example.com");
  await page.getByLabel("Telemóvel").fill("912345678");
  await page.getByLabel("Data de nascimento").fill("1990-05-10");
  await page.getByLabel("NIF").fill("123456789");
  await page.getByLabel(/Documento de identificação/).fill("12345678");
  await page.getByLabel(/carta de condução/).fill("P-1234567");
  await page.getByLabel("Morada", { exact: true }).fill("Rua das Flores 1, Santo Tirso");
  await page.getByRole("checkbox", { name: /Li e aceito/ }).check();
  await page.getByRole("button", { name: /Continuar para pagamento/ }).click();

  // Passo 4 → modalidade online (−5 %): (102 + 24 + 12) × 0,95 = 131,10 €
  await expect(page.getByText("131,10 €").first()).toBeVisible({ timeout: 10_000 });

  // Rascunho gravado na base com o cliente ligado
  const sql = postgres(DB, { prepare: false });
  type Row = { id: string; total: string; token: string; email: string; state: { step: number } };
  let rows: Row[] = [];
  for (let i = 0; i < 20 && rows.length === 0; i++) {
    rows = await sql<Row[]>`
      select b.id, b.total, b.resume_token as token, c.email, b.ai_notes as state
      from core.bookings b join core.customers c on c.id = b.customer_id
      where c.email = 'maria.teste@example.com' and b.status = 'rascunho' and (b.ai_notes->>'step')::int >= 3
      order by b.updated_at desc limit 1`;
    if (rows.length === 0) await new Promise((r) => setTimeout(r, 250));
  }
  expect(rows).toHaveLength(1);
  expect(Number(rows[0]!.total)).toBe(131.1);
  expect(rows[0]!.state.step).toBe(3);

  // Retoma por link: reabre a reserva com a viatura escolhida
  await page.goto(`/reserva/retomar/${rows[0]!.token}`);
  await expect(page).toHaveURL(/\/reserva\?/);
  await expect(page.getByRole("heading", { name: /Pacotes de proteção/ })).toBeVisible(); // reabre no passo 2
  await expect(page.getByText("138,00 €").first()).toBeVisible(); // Plus + GPS repostos; −5 % só no passo 4

  await sql`delete from core.bookings where customer_id = (select id from core.customers where email = 'maria.teste@example.com') or (status = 'rascunho' and customer_id is null and total = 131.10)`;
  await sql`delete from core.customers where email = 'maria.teste@example.com'`;
  await sql.end();
});

test("link de retoma inválido mostra mensagem de expirado", async ({ page }) => {
  await page.goto("/reserva/retomar/00000000-0000-0000-0000-000000000000");
  await expect(page.getByText(/expirou/)).toBeVisible();
});

test("carregar um documento no passo 3 guarda-o e regista o OCR", async ({ page, request }) => {
  const { lev, dev } = dates(8, 2);
  await page.goto(
    `/reserva?lev=balcao&dev=balcao&levData=${lev}&devData=${dev}&idade=30&carta=5&tipo=ligeiro`,
  );
  await page
    .locator("article", { hasText: "Grupo L-B" })
    .first()
    .getByRole("button", { name: /escolher/i })
    .click();
  await page.getByRole("button", { name: /^continuar$/i }).click();
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "base64",
  );
  await page
    .locator('input[type="file"][aria-label="Carta de condução"]')
    .setInputFiles({ name: "carta.png", mimeType: "image/png", buffer: png });
  await expect(page.getByText(/OCR simulado|Lido \(confiança/)).toBeVisible({ timeout: 10_000 });
  const sql = postgres(DB, { prepare: false });
  const rows = await sql<Array<{ kind: string; storage_path: string }>>`
    select kind, storage_path from core.customer_documents order by created_at desc limit 1`;
  expect(rows[0]?.kind).toBe("carta");
  expect(rows[0]?.storage_path).toMatch(/^documents\//);
  await sql`delete from core.customer_documents`;
  await sql`delete from core.bookings where status = 'rascunho'`;
  await sql.end();
  void request;
});
