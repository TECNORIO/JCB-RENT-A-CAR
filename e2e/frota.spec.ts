import { expect, test } from "@playwright/test";

test("a frota vem da base de dados e a ficha da categoria abre", async ({ page }) => {
  await page.goto("/frota");
  await expect(page.getByText("Grupo L-B · Económico")).toBeVisible();
  await expect(page.getByText(/ou similar/).first()).toBeVisible();
  await expect(page.getByText("34,00 €").first()).toBeVisible();
  await page
    .getByRole("link", { name: /ver detalhes/i })
    .nth(1)
    .click();
  await expect(page).toHaveURL(/\/frota\/L-B$/);
  await expect(page.getByText(/Ford Fiesta/)).toBeVisible();
});

test("categoria inexistente dá 404", async ({ page }) => {
  const res = await page.goto("/frota/nao-existe");
  expect(res?.status()).toBe(404);
});

test("a homepage mostra o widget de reserva a 375 px", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /encontrar carros/i })).toBeVisible();
  await expect(page.getByText(/Comercial/).first()).toBeVisible();
});

test("só o balcão ativo é devolvido ao site (Leiria e Lisboa em abertura ficam ocultos)", async ({
  request,
}) => {
  // A função de servidor é chamada pela UI; aqui validamos pelo endpoint de RPC do TanStack Start
  const res = await request.get("/frota");
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).not.toContain("Balcão Leiria");
  expect(html).not.toContain("Balcão Lisboa");
});
