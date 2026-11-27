import { parseArgs } from "node:util";
import { importPilot } from "../src/services/ingestion/secop-pilot.ts";

try {
  const { values } = parseArgs({ options: { limit: { type: "string", default: "25" }, apply: { type: "boolean" }, restart: { type: "boolean" }, batches: { type: "string", default: "50" } } });
  if (!/^\d+$/.test(values.limit)) throw new Error("El límite debe ser un número entero.");
  console.log(await importPilot(Number(values.limit), values.apply ?? false, { restart: values.restart, batches: Number(values.batches) }));
} catch {
  console.error("La importación no terminó. Verifica la conectividad, las migraciones y el límite (1–5000). Ejecuta el mismo comando para reanudar desde el último lote confirmado.");
  process.exitCode = 1;
}
