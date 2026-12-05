import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { expect, test } from "@playwright/test";

if (existsSync(".env")) loadEnvFile(".env");

test("pasa de un perfil a su búsqueda exacta y descarga el CSV", async ({ page, request }) => {
  test.skip(!process.env.DATABASE_URL, "La prueba requiere datos del piloto.");
  await page.goto("/entidades");
  await page.getByRole("list", { name: "Entidades del piloto" }).getByRole("link").first().click();
  await expect(page.getByRole("heading", { name: "Modalidades en la muestra" })).toBeVisible();
  await page.getByRole("link", { name: "Consultar todos los contratos de este perfil" }).click();
  await expect(page).toHaveURL(/codigoEntidad=/);
  const url = await page.getByRole("link", { name: "Descargar esta página (CSV)" }).getAttribute("href");
  expect(url).toContain("codigoEntidad=");
  const response = await request.get(url!);
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("text/csv");
  expect(await response.text()).toMatch(/"ID SECOP II".*"Fuente oficial"[\r\n]+"CO1\./);
});

test("rechaza filtros CSV repetidos", async ({ request }) => {
  expect((await request.get("/contratos/descargar?estado=a&estado=b")).status()).toBe(400);
  expect((await request.get("/contratos/descargar?estado=&estado=a&estado=b")).status()).toBe(400);
});

test("explica por qué la descarga CSV rechaza un rango invertido", async ({ request }) => {
  const dates = await request.get("/contratos/descargar?desde=2026-02-01&hasta=2026-01-31");
  expect(dates.status()).toBe(400);
  expect(await dates.text()).toBe("La fecha final debe ser igual o posterior a la inicial.");

  const amounts = await request.get("/contratos/descargar?minimo=100.000002&maximo=100.000001");
  expect(amounts.status()).toBe(400);
  expect(await amounts.text()).toBe("El valor máximo debe ser igual o mayor al mínimo.");
});
