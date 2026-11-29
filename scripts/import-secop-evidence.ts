import { parseArgs } from "node:util";
import { and, asc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { connectDatabase } from "../src/db/client.ts";
import { secopContracts, secopExecution, secopModifications } from "../src/db/schema/index.ts";
import { querySecop } from "../src/services/sources/secop.ts";
import { pilotScopeName, resolvePilotScope } from "../src/services/sources/secop-scope.ts";
import { checkStorageBudget, secopBatchReserveBytes, StorageBudgetError } from "../src/services/ingestion/storage-budget.ts";

const id = z.string().regex(/^[A-Za-z0-9_.~-]{1,100}$/);
const timestamp = z.iso.datetime({ local: true }).refine((value) => !value.endsWith("Z"));
const modification = z.object({
  identificador: id,
  id_contrato: id,
  tipo: z.string().nullish(),
  fecharegistro: timestamp.nullish(),
});
const decimal = z.string().regex(/^-?\d+(\.\d+)?$/).nullish();
const execution = z.object({
  fila: id,
  identificadorcontrato: id,
  tipoejecucion: z.string().nullish(),
  fechacreacion: timestamp.nullish(),
  fechadeentregaesperada: timestamp.nullish(),
  fechadeentregareal: timestamp.nullish(),
  porcentajedeavanceesperado: decimal,
  porcentaje_de_avance_real: decimal,
});

class EvidenceCursorError extends Error {}

function validatePage<T>(source: string, schema: z.ZodType<T>, payload: unknown) {
  const page = z.array(schema).safeParse(payload);
  if (!page.success) {
    const fields = new Set(page.error.issues.map((issue) => String(issue.path.at(-1))));
    console.error(source + " · campos no válidos: " + [...fields].join(", "));
    throw new Error("Respuesta no válida.");
  }
  if (page.data.length >= 2000) throw new Error("Respuesta potencialmente truncada.");
  return page.data;
}

try {
  const { values } = parseArgs({ options: { limit: { type: "string", default: "25" }, apply: { type: "boolean" }, scope: { type: "string" }, after: { type: "string" } } });
  const limit = Number(values.limit);
  if (!/^\d+$/.test(values.limit) || limit < 1 || limit > 100) throw new Error("Límite inválido.");
  const scope = values.scope === undefined ? undefined : resolvePilotScope(pilotScopeName.parse(values.scope));
  const db = connectDatabase();
  const territory = scope ? and(
    eq(secopContracts.department, scope.department),
    sql`${secopContracts.signedAt} >= ${scope.from}::date`,
    sql`${secopContracts.signedAt} < ${scope.until}::date`,
  ) : undefined;
  const after = id.optional().parse(values.after);
  let boundary;
  if (after) {
    const [previous] = await db.select({ signedAt: secopContracts.signedAt }).from(secopContracts)
      .where(and(territory, eq(secopContracts.id, after))).limit(1);
    if (!previous) throw new EvidenceCursorError("El contrato indicado en --after no está en el alcance solicitado.");
    boundary = sql`(${secopContracts.signedAt}, ${secopContracts.id}) > (${previous.signedAt}::timestamp, ${after})`;
  }
  const rows = await db.select({ id: secopContracts.id }).from(secopContracts)
    .where(and(territory, boundary))
    .orderBy(asc(secopContracts.signedAt), asc(secopContracts.id)).limit(limit + 1);
  const contracts = rows.slice(0, limit);
  const nextAfter = rows.length > limit ? contracts.at(-1)?.id ?? null : null;
  const modifications = new Map<string, typeof secopModifications.$inferInsert>();
  const executions = new Map<string, typeof secopExecution.$inferInsert>();

  for (let start = 0; start < contracts.length; start += 10) {
    const batch = contracts.slice(start, start + 10).map((contract) => id.parse(contract.id));
    const keys = new Set(batch);
    const filter = " in (" + batch.map((key) => "'" + key + "'").join(",") + ")";
    const modificationRows = validatePage("cb9c-h8sn", modification, await querySecop("cb9c-h8sn", {
      $where: "id_contrato" + filter, $select: "identificador,id_contrato,tipo,fecharegistro", $limit: "2000",
    }));
    for (const row of modificationRows) {
      if (!keys.has(row.id_contrato) || modifications.has(row.identificador)) throw new Error("Clave de modificación no inequívoca.");
      modifications.set(row.identificador, { id: row.identificador, contractId: row.id_contrato, kind: row.tipo, registeredAt: row.fecharegistro });
    }
    const executionRows = validatePage("mfmm-jqmq", execution, await querySecop("mfmm-jqmq", {
      $where: "identificadorcontrato" + filter, $select: ":id as fila,identificadorcontrato,tipoejecucion,fechacreacion,fechadeentregaesperada,fechadeentregareal,porcentajedeavanceesperado,porcentaje_de_avance_real", $limit: "2000",
    }));
    for (const row of executionRows) {
      if (!keys.has(row.identificadorcontrato) || executions.has(row.fila)) throw new Error("Clave de ejecución no inequívoca.");
      executions.set(row.fila, {
        id: row.fila, contractId: row.identificadorcontrato, kind: row.tipoejecucion, createdAt: row.fechacreacion,
        expectedAt: row.fechadeentregaesperada, deliveredAt: row.fechadeentregareal,
        expectedProgress: row.porcentajedeavanceesperado, reportedProgress: row.porcentaje_de_avance_real,
      });
    }
  }

  if (modifications.size > 5000 || executions.size > 5000) throw new Error("Reduce el límite de contratos para acotar la escritura.");

  if (values.apply && (modifications.size || executions.size)) {
    await checkStorageBudget(db, secopBatchReserveBytes);
    const modificationWrite = modifications.size ? db.insert(secopModifications).values([...modifications.values()])
      .onConflictDoUpdate({ target: secopModifications.id, set: {
        contractId: sql`excluded.contract_id`, kind: sql`excluded.kind`, registeredAt: sql`excluded.registered_at`,
      } }) : undefined;
    const executionWrite = executions.size ? db.insert(secopExecution).values([...executions.values()])
      .onConflictDoUpdate({ target: secopExecution.id, set: {
        contractId: sql`excluded.contract_id`, kind: sql`excluded.kind`, createdAt: sql`excluded.created_at`,
        expectedAt: sql`excluded.expected_at`, deliveredAt: sql`excluded.delivered_at`,
        expectedProgress: sql`excluded.expected_progress`, reportedProgress: sql`excluded.reported_progress`,
      } }) : undefined;
    if (modificationWrite && executionWrite) await db.batch([modificationWrite, executionWrite]);
    else if (modificationWrite) await modificationWrite;
    else if (executionWrite) await executionWrite;
  }

  console.log({ scope: scope?.checkpoint ?? null, nextAfter, contracts: contracts.length, modifications: modifications.size, executionRows: executions.size, wrote: Boolean(values.apply && (modifications.size || executions.size)) });
} catch (error) {
  if (error instanceof StorageBudgetError || error instanceof EvidenceCursorError) console.error(error.message);
  else console.error("No se completó la carga de evidencia SECOP II. Revisa la migración, las fuentes, el alcance y el límite (1–100).");
  process.exitCode = 1;
}
