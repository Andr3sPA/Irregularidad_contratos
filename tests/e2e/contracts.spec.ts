import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { expect, test } from "@playwright/test";

if (existsSync(".env")) loadEnvFile(".env");

test("valida filtros y mantiene disponible el formulario", async ({ page }) => {
  await page.goto("/contratos?desde=2026-01-09&hasta=2026-01-01");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("La fecha final debe ser igual o posterior a la inicial");
  await expect(page.getByLabel("Firma desde")).toHaveValue("2026-01-09");
  await expect(page.getByLabel("Firma hasta")).toHaveValue("2026-01-01");
  await expect(page.getByRole("button", { name: "Buscar" })).toBeVisible();
});

test("recupera un enlace con cursor inválido y conserva los filtros", async ({ page }) => {
  await page.goto("/contratos?departamentoExacto=Risaralda&desde=2026-01-12&orden=antiguos&cursor=invalido");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("El cursor de esta página no es válido.");
  await page.getByRole("link", { name: "Volver a la primera página" }).click();
  await expect(page).not.toHaveURL(/cursor=/);
  const params = new URL(page.url()).searchParams;
  expect(params.has("cursor")).toBe(false);
  expect(params.get("departamentoExacto")).toBe("Risaralda");
  await expect(page.getByLabel("Firma desde")).toHaveValue("2026-01-12");
  await expect(page.getByLabel("Orden")).toHaveValue("antiguos");
  await expect(page.getByRole("link", { name: "Volver a la primera página" })).toHaveCount(0);
});

test("usa filtros combinados, páginas acotadas y URLs compartibles", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba de integración requiere datos del piloto en Neon.");
  await page.goto("/contratos?departamento=Antioquia&desde=2026-01-01&hasta=2026-01-09&orden=antiguos");
  const results = page.getByRole("region", { name: "Resultados" });
  await expect(results.getByRole("listitem")).toHaveCount(20);
  const firstPage = await results.getByRole("link", { name: "Ver proceso oficial" }).evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  await page.getByRole("link", { name: "Siguiente página" }).click();
  await expect(page).toHaveURL(/cursor=/);
  await expect(results.getByRole("listitem")).toHaveCount(20);
  const nextPage = await results.getByRole("link", { name: "Ver proceso oficial" }).evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(nextPage).not.toEqual(firstPage);
  await page.reload();
  await expect(page.getByLabel("Departamento de la entidad")).toHaveValue("Antioquia");
  await expect(page.locator('datalist#departamentos-cargados option[value="Antioquia"]')).toHaveCount(1);
  await expect(page.getByRole("region", { name: "Cobertura del piloto" })).toContainText("01/01/2026 al 09/01/2026");
  await expect(page.getByLabel("Firma desde")).toHaveValue("2026-01-01");
  await page.goto("/contratos?departamento=__sin_resultados__");
  await expect(page.getByRole("status")).toContainText("No hay contratos");
});
