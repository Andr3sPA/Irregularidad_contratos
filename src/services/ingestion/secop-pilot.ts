import { getTableColumns, sql } from "drizzle-orm";
import { connectDatabase } from "../../db/client.ts";
import { secopContracts, secopProcesses } from "../../db/schema/index.ts";
import { checkStorageBudget, secopBatchReserveBytes } from "./storage-budget.ts";
import { advanceCheckpoint, getCheckpoint } from "./checkpoint.ts";
import { assertSecopWindowRetained, secopRetentionCutoff } from "./secop-retention.ts";
import { resolvePilotScope, type PilotScopeName } from "../sources/secop-scope.ts";
import { readMatchingProcesses, readPilotPage, type PilotCursor } from "../sources/secop.ts";

function changedByImport(table: typeof secopContracts | typeof secopProcesses, row: object) {
  const entries = Object.entries(getTableColumns(table)).filter(([key]) => key !== "id" && Object.hasOwn(row, key));
  const incoming = entries.map(([key, column]) => ({
    key, column, value: sql`excluded.${sql.identifier(column.name)}`,
  }));
  return {
    set: Object.fromEntries(incoming.map(({ key, value }) => [key, value])),
    setWhere: sql`row(${sql.join(incoming.map(({ column }) => column), sql`, `)})
      is distinct from row(${sql.join(incoming.map(({ value }) => value), sql`, `)})`,
  };
}

const batchSize = 100;
export const pilotLimit = 5000;

export async function importPilot(limit: number, apply: boolean, { restart = false, batches = 50, cycle = false, scope = "antioquia" as PilotScopeName } = {}) {
  const { checkpoint: scopeKey, from } = resolvePilotScope(scope);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > pilotLimit) {
    throw new Error(`El límite debe estar entre 1 y ${pilotLimit}.`);
  }
  if (!Number.isSafeInteger(batches) || batches < 1 || batches > 50 || ((restart || cycle) && !apply)) {
    throw new Error("Opciones de sincronización no válidas.");
  }
  if (apply) assertSecopWindowRetained(from, secopRetentionCutoff);
  const db = apply ? connectDatabase() : undefined;
  const databaseBytes = db ? await checkStorageBudget(db, secopBatchReserveBytes) : null;
  let checkpoint = db ? await getCheckpoint(db, scopeKey, restart, cycle ? limit : undefined) : undefined;
  let read = checkpoint?.rowsRead ?? 0;
  let linked = checkpoint?.rowsLinked ?? 0;
  let cursor: PilotCursor | undefined = checkpoint?.signedAt && checkpoint.contractId
    ? { signedAt: checkpoint.signedAt, id: checkpoint.contractId }
    : undefined;
  let exhausted = checkpoint?.exhausted ?? false;
  let completedBatches = 0;
  const seen = new Set<string>();
  while (read < limit && completedBatches < batches && !exhausted) {
    const rows = await readPilotPage(Math.min(batchSize, limit - read), cursor, scope);
    if (!rows.length) {
      if (db && checkpoint) await advanceCheckpoint(db, checkpoint, cursor, 0, 0, true);
      exhausted = true;
      break;
    }
    const last = rows[rows.length - 1];
    const nextCursor = { signedAt: last.fecha_de_firma, id: last.id_contrato };
    const matches = await readMatchingProcesses(rows);
    const matchByContract = new Map(matches.map((row) => [row.id_contrato, row.id_del_proceso]));
    const processes = new Map(matches.map((row) => [row.id_del_proceso, {
      id: row.id_del_proceso,
      entityCode: row.codigo_entidad,
      reference: row.referencia_del_proceso,
      sourceUrl: row.urlproceso,
    }]));
    const contracts = rows.map((row) => {
      if (seen.has(row.id_contrato)) throw new Error("SECOP II repitió un contrato entre páginas.");
      seen.add(row.id_contrato);
      return {
        id: row.id_contrato,
        reference: row.referencia_del_contrato,
        sourceProcessReference: row.proceso_de_compra,
        processId: matchByContract.get(row.id_contrato) ?? null,
        entityCode: row.codigo_entidad,
        entityName: row.nombre_entidad,
        supplierCode: row.codigo_proveedor,
        department: row.departamento,
        municipality: row.ciudad,
        subject: row.objeto_del_contrato,
        status: row.estado_contrato,
        modality: row.modalidad_de_contratacion,
        category: row.codigo_de_categoria_principal,
        publishedValue: row.valor_del_contrato ?? null,
        signedAt: row.fecha_de_firma,
        sourceUpdatedAt: row.ultima_actualizacion ?? null,
        sourceUrl: row.urlproceso,
      };
    });
    if (db && checkpoint) {
      await checkStorageBudget(db, secopBatchReserveBytes);
      const advance = advanceCheckpoint(db, checkpoint, nextCursor, rows.length, matches.length);
      const contractWrite = db.insert(secopContracts).values(contracts).onConflictDoUpdate({
        target: secopContracts.id,
        ...changedByImport(secopContracts, contracts[0]),
      });
      if (processes.size) {
        const processRows = [...processes.values()];
        const processWrite = db.insert(secopProcesses).values(processRows).onConflictDoUpdate({
          target: secopProcesses.id,
          ...changedByImport(secopProcesses, processRows[0]),
        });
        await db.batch([advance, processWrite, contractWrite]);
      } else {
        await db.batch([advance, contractWrite]);
      }
    }
    read += rows.length;
    linked += matches.length;
    cursor = nextCursor;
    completedBatches++;
    if (checkpoint) checkpoint = { ...checkpoint, revision: checkpoint.revision + 1, rowsRead: read, rowsLinked: linked };
  }
  return { scope: scopeKey, read, linked, completedBatches, exhausted, databaseBytes, cutoff: cursor?.signedAt ?? null, wrote: apply && completedBatches > 0 };
}
