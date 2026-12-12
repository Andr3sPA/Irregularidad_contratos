import { parseArgs } from "node:util";
import { and, asc, eq, sql } from "drizzle-orm";
import { connectDatabase } from "../src/db/client.ts";
import { secopContracts, secopExecution, secopModifications } from "../src/db/schema/index.ts";
import { evidenceId, readSecopEvidence } from "../src/services/sources/secop-evidence.ts";
import { assertPilotScopeWritable, pilotScopeName, PilotScopeWriteError, resolvePilotScope } from "../src/services/sources/secop-scope.ts";
import { changedByImport } from "../src/services/ingestion/changed-by-import.ts";
import { checkStorageBudget, secopBatchReserveBytes, StorageBudgetError } from "../src/services/ingestion/storage-budget.ts";
import { assertSecopWindowRetained, secopRetentionCutoff, SecopRetentionError } from "../src/services/ingestion/secop-retention.ts";

class EvidenceCursorError extends Error {}

try {
  const { values } = parseArgs({ options: { limit: { type: "string", default: "25" }, apply: { type: "boolean" }, scope: { type: "string" }, after: { type: "string" } } });
  const limit = Number(values.limit);
  if (!/^\d+$/.test(values.limit) || limit < 1 || limit > 100) throw new Error("Límite inválido.");
  const scope = values.scope === undefined ? undefined : resolvePilotScope(pilotScopeName.parse(values.scope));
  const after = evidenceId.optional().parse(values.after);
  if (values.apply && scope) assertPilotScopeWritable(scope);
  const cutoff = values.apply ? secopRetentionCutoff : null;
  if (cutoff !== null) assertSecopWindowRetained(scope?.from ?? cutoff, cutoff);
  const db = connectDatabase();
  const eligibleContracts = scope ? and(
    eq(secopContracts.department, scope.department),
    sql`${secopContracts.signedAt} >= ${scope.from}::date`,
    sql`${secopContracts.signedAt} < ${scope.until}::date`,
  ) : cutoff ? sql`${secopContracts.signedAt} >= ${cutoff}::date` : undefined;
  let boundary;
  if (after) {
    const [previous] = await db.select({ signedAt: secopContracts.signedAt }).from(secopContracts)
      .where(and(eligibleContracts, eq(secopContracts.id, after))).limit(1);
    if (!previous) throw new EvidenceCursorError("El contrato indicado en --after no está en el alcance solicitado.");
    boundary = sql`(${secopContracts.signedAt}, ${secopContracts.id}) > (${previous.signedAt}::timestamp, ${after})`;
  }
  const rows = await db.select({ id: secopContracts.id }).from(secopContracts)
    .where(and(eligibleContracts, boundary))
    .orderBy(asc(secopContracts.signedAt), asc(secopContracts.id)).limit(limit + 1);
  const contracts = rows.slice(0, limit);
  const nextAfter = rows.length > limit ? contracts.at(-1)?.id ?? null : null;
  const { modifications, executions } = await readSecopEvidence(contracts.map(({ id }) => id));

  if (values.apply && (modifications.size || executions.size)) {
    await checkStorageBudget(db, secopBatchReserveBytes);
    const modificationRows = [...modifications.values()];
    const executionRows = [...executions.values()];
    const modificationWrite = modificationRows.length ? db.insert(secopModifications).values(modificationRows)
      .onConflictDoUpdate({ target: secopModifications.id, ...changedByImport(secopModifications, modificationRows[0]) }) : undefined;
    const executionWrite = executionRows.length ? db.insert(secopExecution).values(executionRows)
      .onConflictDoUpdate({ target: secopExecution.id, ...changedByImport(secopExecution, executionRows[0]) }) : undefined;
    if (modificationWrite && executionWrite) await db.batch([modificationWrite, executionWrite]);
    else if (modificationWrite) await modificationWrite;
    else if (executionWrite) await executionWrite;
  }

  console.log({ scope: scope?.checkpoint ?? null, nextAfter, contracts: contracts.length, modifications: modifications.size, executionRows: executions.size, wrote: Boolean(values.apply && (modifications.size || executions.size)) });
} catch (error) {
  if (error instanceof StorageBudgetError || error instanceof EvidenceCursorError || error instanceof SecopRetentionError || error instanceof PilotScopeWriteError) console.error(error.message);
  else console.error("No se completó la carga de evidencia SECOP II. Revisa la migración, las fuentes, el alcance y el límite (1–100).");
  process.exitCode = 1;
}
