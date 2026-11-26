import { parseArgs } from "node:util";
import { importPilot } from "../src/services/ingestion/secop-pilot.ts";

try {
  const { values } = parseArgs({ options: { limit: { type: "string", default: "25" }, apply: { type: "boolean" } } });
  if (!/^\d+$/.test(values.limit)) throw new Error("El límite debe ser un número entero.");
  console.log(await importPilot(Number(values.limit), values.apply ?? false));
} catch {
  console.error("La importación no terminó. Verifica la conectividad, las migraciones y el límite (1–5000). Los lotes confirmados se pueden ejecutar nuevamente.");
  process.exitCode = 1;
}
