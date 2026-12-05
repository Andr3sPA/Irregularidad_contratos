import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { expect, test } from "@playwright/test";

if (existsSync(".env")) loadEnvFile(".env");

test("mantiene accesibles las secciones de relaciones y señales", async ({ page }) => {
  await page.goto("/estadisticas");
  await expect(page.getByRole("region", { name: "Relaciones entre entidades y proveedores" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Señales del piloto" }).getByRole("link", { name: "Ver señales y evidencia" }))
    .toHaveAttribute("href", "/riesgos");
});

test("muestra cobertura, distribuciones y vínculos de las estadísticas del piloto", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/estadisticas");
  await expect(page.getByRole("region", { name: "Cobertura de estadísticas" }))
    .toContainText("01/01/2026 al 09/01/2026");
  await expect(page.getByRole("region", { name: "Cobertura de estadísticas" }))
    .toContainText("9 de 9 días del rango con contratos cargados");
  await expect(page.getByRole("region", { name: "Departamento de la entidad" })).toContainText("Antioquia");
  await expect(page.getByRole("region", { name: "Contratos por día de firma" }).getByText("09/01/2026", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Entidades con más contratos en el piloto" }).getByRole("link").first())
    .toHaveAttribute("href", /^\/entidades\//);
  const weekly = page.getByRole("table", { name: "Contratos por semana y departamento" });
  const currentWeek = weekly.getByRole("row").filter({ hasText: "05/01/2026 al 11/01/2026" });
  await expect(currentWeek).toContainText("5 de 7");
  await expect(currentWeek.getByRole("link", { name: "Antioquia" }))
    .toHaveAttribute("href", "/contratos?departamentoExacto=Antioquia&desde=2026-01-05&hasta=2026-01-11");
  const relationships = page.getByRole("region", { name: "Contrataciones recurrentes" });
  await expect(relationships.getByRole("listitem").first()).toContainText("contratos de la entidad");
  await expect(relationships.getByRole("link", { name: /^Proveedor / }).first()).toHaveAttribute("href", /^\/proveedores\//);
  await expect(page.getByRole("region", { name: "Señales del piloto" })).toContainText(/[1-9]\d* por modificaciones generales repetidas/);
});

test("abre los contratos de la cobertura con sede exacta y fechas reutilizables", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/estadisticas");
  await page.getByRole("region", { name: "Cobertura de estadísticas" }).getByRole("link", { name: "Antioquia" }).click();
  await expect(page.getByRole("heading", { name: "Resultados" })).toBeVisible();
  const url = new URL(page.url());
  expect(url.searchParams.get("departamentoExacto")).toBe("Antioquia");
  expect(url.searchParams.get("desde")).toBe("2026-01-01");
  expect(url.searchParams.get("hasta")).toBe("2026-01-09");
  await expect(page.getByLabel("Departamento de la entidad (exacto)")).toHaveValue("Antioquia");
  await expect(page.getByRole("link", { name: "Descargar esta página (CSV)" }))
    .toHaveAttribute("href", /departamentoExacto=Antioquia/);
  await page.goto("/contratos?departamentoExacto=Antio");
  await expect(page.getByRole("status")).toContainText("No hay contratos para estos filtros.");
});

test("abre los contratos de una pareja entidad-proveedor y conserva ambos códigos en el CSV", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/estadisticas");
  const pair = page.getByRole("region", { name: "Contrataciones recurrentes" }).getByRole("listitem").first();
  const entityHref = await pair.getByRole("link", { name: /.+/ }).first().getAttribute("href");
  const supplierHref = await pair.getByRole("link", { name: /^Proveedor / }).getAttribute("href");
  await pair.getByRole("link", { name: "Consultar contratos del vínculo" }).click();
  await expect(page.getByRole("heading", { name: "Resultados" })).toBeVisible();
  const filters = new URL(page.url()).searchParams;
  expect(filters.get("codigoEntidad")).toBe(decodeURIComponent(entityHref!.split("/").at(-1)!));
  expect(filters.get("proveedor")).toBe(decodeURIComponent(supplierHref!.split("/").at(-1)!));
  const csvHref = await page.getByRole("link", { name: "Descargar esta página (CSV)" }).getAttribute("href");
  const csv = new URL(csvHref!, page.url()).searchParams;
  expect(csv.get("codigoEntidad")).toBe(filters.get("codigoEntidad"));
  expect(csv.get("proveedor")).toBe(filters.get("proveedor"));
});

test("abre contratos de un municipio con coincidencia exacta para ambas sedes", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/estadisticas");
  const municipalities = page.getByRole("region", { name: "Municipios con más contratos cargados" });
  await expect(municipalities.getByText("No Definido", { exact: false })).toHaveCount(0);
  await municipalities.getByRole("link", { name: /, Antioquia$/ }).first().click();
  await expect(page.getByRole("heading", { name: "Resultados" })).toBeVisible();
  const params = new URL(page.url()).searchParams;
  expect(params.get("departamentoExacto")).toBe("Antioquia");
  const municipality = params.get("municipioExacto");
  expect(municipality).toBeTruthy();
  await expect(page.getByLabel("Municipio de la entidad (exacto)")).toHaveValue(municipality!);
  await expect(page.getByRole("link", { name: "Descargar esta página (CSV)" }))
    .toHaveAttribute("href", /municipioExacto=/);
});
