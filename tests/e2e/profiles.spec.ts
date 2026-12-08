import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { expect, test } from "@playwright/test";

test("recupera la primera página de los directorios conservando la búsqueda", async ({ page }) => {
  for (const [directory, label] of [["entidades", "Nombre de entidad o código SECOP"], ["proveedores", "Código SECOP"]]) {
    await page.goto(`/${directory}?q=SECOP-01&cursor=.`);
    await expect(page.getByRole("main").getByRole("alert")).toHaveText("El cursor de esta página no es válido.");
    await page.getByRole("link", { name: "Volver a la primera página" }).click();
    await expect(page).toHaveURL(new RegExp(`/${directory}\\?q=SECOP-01$`));
    await expect(page.getByLabel(label, { exact: true })).toHaveValue("SECOP-01");
  }
});

test("limpia la búsqueda de entidades y proveedores", async ({ page }) => {
  for (const [directory, label] of [["entidades", "Nombre de entidad o código SECOP"], ["proveedores", "Código SECOP"]]) {
    await page.goto(`/${directory}?q=SECOP-01`);
    await page.getByRole("link", { name: "Limpiar búsqueda" }).click();
    await expect(page).toHaveURL(new RegExp(`/${directory}$`));
    await expect(page.getByLabel(label, { exact: true })).toHaveValue("");
    await expect(page.getByRole("link", { name: "Limpiar búsqueda" })).toHaveCount(0);
  }
});

if (existsSync(".env")) loadEnvFile(".env");

test("conecta un resultado de contratos con su entidad y sus fuentes", async ({ page, request }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/contratos");
  const results = page.getByRole("region", { name: "Resultados" });
  await results.getByRole("heading", { level: 3 }).first().getByRole("link").click();
  await expect(page).toHaveURL(/\/contratos\/CO1\./);
  await expect(page.getByRole("link", { name: "Ver proceso oficial" })).toHaveAttribute("href", /^https:\/\/community\.secop\.gov\.co\//);
  await expect(page.getByRole("link", { name: /índice oficial de documentos/ })).toHaveAttribute("href", /datos\.gov\.co\/resource\/dmgg-8hin/);
  await expect(page.getByRole("heading", { name: "Ejecución en la muestra" })).toBeVisible();
  const id = decodeURIComponent(new URL(page.url()).pathname.split("/").at(-1)!);
  const csvLink = await page.getByRole("link", { name: "Descargar este contrato (CSV)" }).getAttribute("href");
  const csv = await request.get(csvLink!);
  expect(csv.ok()).toBe(true);
  expect(csv.headers()["content-disposition"]).toBe(`attachment; filename="rastro-publico-secop-ii-${id}.csv"`);
  await expect(page.getByText(/documento del proveedor|datos bancarios/i)).toHaveCount(0);
  await page.locator("main a[href^='/entidades/']").click();
  await expect(page).toHaveURL(/\/entidades\//);
  await expect(page.getByRole("heading", { name: "Contratos recientes" })).toBeVisible();
});

test("vuelve desde una ficha a la misma búsqueda y página", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/contratos?departamentoExacto=Antioquia&orden=antiguos");
  await page.getByRole("link", { name: "Siguiente página" }).click();
  await expect(page).toHaveURL(/cursor=/);
  const resultsUrl = page.url();
  const results = page.getByRole("region", { name: "Resultados" });
  await results.getByRole("heading", { level: 3 }).first().getByRole("link").click();
  await page.getByRole("link", { name: "Volver al buscador" }).click();
  await expect(page).toHaveURL(resultsUrl);
});

test("permite abrir un proveedor del directorio por código SECOP", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/proveedores");
  const directory = page.getByRole("list", { name: "Proveedores del piloto" });
  await expect(directory.getByRole("listitem")).toHaveCount(30);
  await directory.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/proveedores\//);
  await expect(page.getByRole("heading", { name: /^Proveedor / })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Contratos recientes" })).toBeVisible();
});

test("responde 404 para una clave de contrato inválida", async ({ request }) => {
  const response = await request.get("/contratos/%24");
  expect(response.status()).toBe(404);
});
