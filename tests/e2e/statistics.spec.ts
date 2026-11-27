import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { expect, test } from "@playwright/test";

if (existsSync(".env")) loadEnvFile(".env");

test("muestra cobertura, distribuciones y vínculos de las estadísticas del piloto", async ({ page }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/estadisticas");
  await expect(page.getByRole("region", { name: "Cobertura de estadísticas" }))
    .toContainText("01/01/2026 al 09/01/2026");
  await expect(page.getByRole("region", { name: "Departamento de la entidad" })).toContainText("Antioquia");
  await expect(page.getByRole("region", { name: "Contratos por día de firma" }).getByRole("listitem")).toHaveCount(9);
  await expect(page.getByRole("region", { name: "Entidades con más contratos en el piloto" }).getByRole("link").first())
    .toHaveAttribute("href", /^\/entidades\//);
  const relationships = page.getByRole("region", { name: "Contrataciones recurrentes" });
  await expect(relationships.getByRole("listitem").first()).toContainText("contratos de la entidad");
  await expect(relationships.getByRole("link", { name: /^Proveedor / }).first()).toHaveAttribute("href", /^\/proveedores\//);
  await expect(page.getByRole("region", { name: "Señales del piloto" })).toContainText("2 por modificaciones generales repetidas");
});
