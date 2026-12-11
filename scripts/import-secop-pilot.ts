import { parseArgs } from "node:util";
import { pilotScopeName, PilotScopeWriteError } from "../src/services/sources/secop-scope.ts";
import { SecopRetentionError } from "../src/services/ingestion/secop-retention.ts";
import { StorageBudgetError } from "../src/services/ingestion/storage-budget.ts";
import { importPilot } from "../src/services/ingestion/secop-pilot.ts";

try {
  const { values } = parseArgs({ options: { scope: { type: "string", default: "antioquia" }, limit: { type: "string", default: "25" }, apply: { type: "boolean" }, restart: { type: "boolean" }, cycle: { type: "boolean" }, batches: { type: "string", default: "50" } } });
  if (!/^\d+$/.test(values.limit) || !/^\d+$/.test(values.batches)) throw new Error("El límite debe ser un número entero.");
  const scope = pilotScopeName.safeParse(values.scope);
  if (!scope.success) {
    console.error("Valores válidos para --scope: " + pilotScopeName.options.join(", ") + ".");
    process.exitCode = 1;
  } else {
    console.log(await importPilot(Number(values.limit), values.apply ?? false, {
      scope: scope.data, restart: values.restart, cycle: values.cycle, batches: Number(values.batches),
    }));
  }
} catch (error) {
  if (error instanceof StorageBudgetError || error instanceof SecopRetentionError || error instanceof PilotScopeWriteError) {
    console.error(error.message);
  } else {
    console.error("La importación no terminó. Verifica la conectividad, las migraciones y el límite (1–5000). Ejecuta el mismo comando para reanudar desde el último lote confirmado.");
  }
  process.exitCode = 1;
}
