import { expect, test } from "@playwright/test";

function dates(daysFromNow: number, days: number) {
  const p = new Date();
  p.setDate(p.getDate() + daysFromNow);
  const d = new Date(p);
  d.setDate(d.getDate() + days);
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  return { lev: `${iso(p)}T10:00`, dev: `${iso(d)}T10:00` };
}

test("pesquisa pelo servidor devolve categorias com preço total", async ({ page }) => {
  const { lev, dev } = dates(5, 2);
  await page.goto(
    `/reserva?lev=balcao&dev=balcao&levData=${lev}&devData=${dev}&idade=30&carta=5&tipo=ligeiro`,
  );
  await expect(page.getByText(/Balcão: Balcão Santo Tirso/)).toBeVisible();
  await expect(page.getByText("68,00 €").first()).toBeVisible(); // L-B: 34 €/dia × 2
  await expect(page.getByRole("button", { name: /escolher/i }).first()).toBeEnabled();
});

test("condutor de 22 anos vê o suplemento jovem incluído", async ({ page }) => {
  const { lev, dev } = dates(5, 3);
  await page.goto(
    `/reserva?lev=balcao&dev=balcao&levData=${lev}&devData=${dev}&idade=22&carta=3&tipo=ligeiro`,
  );
  await expect(page.getByText("inclui suplemento condutor jovem: 36,00 €").first()).toBeVisible();
});

test("morada a 8 km é aceite com taxa; morada a 25 km é recusada", async ({ page }) => {
  const { lev, dev } = dates(5, 2);
  await page.goto(
    `/reserva?lev=morada&levMorada=Trofa&dev=balcao&levData=${lev}&devData=${dev}&idade=30&carta=5&tipo=ligeiro`,
  );
  await expect(page.getByText(/Entrega\/recolha a .* km/)).toBeVisible();
  await page.goto(
    `/reserva?lev=morada&levMorada=Porto&dev=balcao&levData=${lev}&devData=${dev}&idade=30&carta=5&tipo=ligeiro`,
  );
  await expect(page.getByRole("alert")).toContainText(/fora do raio/i);
});

test("menos de 2 anos de carta é recusado pelo servidor", async ({ page }) => {
  const { lev, dev } = dates(5, 2);
  await page.goto(
    `/reserva?lev=balcao&dev=balcao&levData=${lev}&devData=${dev}&idade=30&carta=1&tipo=ligeiro`,
  );
  await expect(page.getByRole("alert")).toContainText(/2 anos de carta/i);
});
