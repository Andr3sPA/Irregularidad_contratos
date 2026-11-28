import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";

const sections = [
  ["/contratos", "Cobertura del piloto"],
  ["/estadisticas", "Cobertura de estadísticas"],
  ["/riesgos", "Cobertura de señales"],
] as const;

class CoverageError extends Error {}

function publicOrigin(value?: string) {
  const url = new URL(value ?? "");
  const loopback = url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if ((!loopback && url.protocol !== "https:") || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new CoverageError("Indica el origen HTTPS del portal o una URL HTTP local, sin ruta ni credenciales.");
  }
  return url.origin;
}

async function verifyCoverage(origin: string, department?: string) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    let baseline: string[] | undefined;
    for (const [path, label] of sections) {
      const response = await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 20_000 });
      if (!response?.ok() || new URL(page.url()).origin !== origin || new URL(page.url()).pathname !== path) {
        throw new CoverageError(`${path} no respondió como una página pública del portal.`);
      }
      const coverage = page.getByRole("region", { name: label, exact: true });
      const rows = coverage.getByRole("listitem");
      await rows.first().waitFor({ timeout: 10_000 });
      const labels = await rows.locator("strong").allTextContents();
      if (department && !labels.some((label) => label.localeCompare(department, "es-CO", { sensitivity: "base" }) === 0)) {
        throw new CoverageError(`${path} no muestra cobertura para el departamento solicitado.`);
      }
      const current = (await rows.allTextContents()).map((row) => row.replace(/\s+/g, " ").trim());
      if (baseline && (current.length !== baseline.length || baseline.some((row, index) => row !== current[index]))) {
        throw new CoverageError(`${path} muestra una cobertura distinta al buscador. Repite tras la revalidación.`);
      }
      baseline ??= current;
      console.log(path);
      for (const row of current) console.log(`  ${row}`);
    }
  } finally {
    await browser.close();
  }
}

try {
  const { values } = parseArgs({ options: { url: { type: "string" }, department: { type: "string" } } });
  const origin = publicOrigin(values.url);
  await verifyCoverage(origin, values.department?.trim());
  console.log("Cobertura pública verificada.");
} catch (error) {
  console.error(error instanceof CoverageError ? error.message
    : "No se pudo verificar la cobertura. Revisa --url, --department, Chromium y el acceso público al despliegue.");
  process.exitCode = 1;
}
