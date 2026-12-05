import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { expect, test } from "@playwright/test";

if (existsSync(".env")) loadEnvFile(".env");

test("publica reglas, umbrales y fuentes de la metodología", async ({ page }) => {
  await page.goto("/metodologia");
  await expect(page.getByRole("heading", { name: "Información contractual incompleta" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Modificaciones generales repetidas" })).toBeVisible();
  await expect(page.getByText("Versión 1.0.0", { exact: false })).toHaveCount(2);
  await expect(page.getByRole("link", { name: "Ficha del conjunto en Datos Abiertos" })).toHaveCount(2);
});

test("mantiene visible la sección de cobertura de Riesgos", async ({ page }) => {
  await page.goto("/riesgos");
  await expect(page.getByRole("region", { name: "Cobertura de señales" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Consultar metodología y umbrales" })).toHaveAttribute("href", "/metodologia");
});

test("muestra la evidencia de una coincidencia real del piloto", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/riesgos");
  await expect(page.getByRole("region", { name: "Cobertura de señales" })).toContainText(/\d+ eventos en \d+ contratos/);
  const territorial = page.getByRole("region", { name: "Evidencia de modificaciones por departamento" });
  const antioquia = territorial.getByRole("listitem").filter({ hasText: "Antioquia" });
  await expect(antioquia).toContainText(/\d+ de [\d.]+ contratos con evidencia/);
  const repeat = page.getByRole("region", { name: "Modificaciones generales repetidas" });
  const record = repeat.getByRole("listitem").first();
  await expect(record).toContainText("eventos distintos. Identificadores:");
  await expect(record.getByRole("link", { name: "Consultar registros oficiales" })).toHaveAttribute("href", /datos\.gov\.co\/resource\/cb9c-h8sn\.json/);
});
