import { expect, test } from "@playwright/test";

test("permite consultar el estado de contratos y llegar a las fuentes sin sesión", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Consulta la contratación pública colombiana" })).toBeVisible();
  await page.getByRole("link", { name: "Consultar contratos", exact: true }).click();
  await expect(page).toHaveURL(/\/contratos$/);
  await expect(page.getByText("Todavía no hay contratos publicados en el portal.")).toBeVisible();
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
