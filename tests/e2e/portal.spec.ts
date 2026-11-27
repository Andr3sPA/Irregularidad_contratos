import { expect, test } from "@playwright/test";

test("permite consultar el estado de contratos y llegar a las fuentes sin sesión", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "El contrato tiene historia." })).toBeVisible();
  await page.getByRole("link", { name: "Consultar contratos", exact: true }).click();
  await expect(page).toHaveURL(/\/contratos$/);
  await expect(page.getByRole("region", { name: "Cobertura del piloto" })).toBeVisible();
  await page.getByRole("link", { name: "Consultar fuentes oficiales" }).click();
  await expect(page.getByRole("heading", { name: "Fuentes oficiales" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Contratos electrónicos/ }))
    .toHaveAttribute("href", /datos\.gov\.co/);
});

test("las páginas públicas se pueden abrir desde la navegación", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" });
  for (const title of ["Entidades", "Proveedores", "Estadísticas", "Señales de riesgo", "Metodología"]) {
    await nav.getByRole("link", { name: title, exact: true }).click();
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  }
  const hasHorizontalOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > window.innerWidth);
  expect(hasHorizontalOverflow).toBe(false);
});

test("aplica cabeceras de navegación defensivas en el portal público", async ({ request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  const headers = response.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
});

test("la portada permite buscar y carga su imagen en la ventana disponible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "El contrato tiene historia." })).toBeVisible();
  await expect(page.getByRole("img", { name: /obra vial/ })).toBeVisible();
  await expect.poll(() => page.getByRole("img", { name: /obra vial/ }).evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByLabel("Buscar por número, entidad u objeto").fill("mantenimiento vial");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page).toHaveURL(/\/contratos\?q=mantenimiento\+vial/);
  await expect(page.getByLabel("Buscar por número, entidad u objeto")).toHaveValue("mantenimiento vial");
});
