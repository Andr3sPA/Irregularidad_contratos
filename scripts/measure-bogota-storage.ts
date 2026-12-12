import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { z } from "zod";
import { secopContracts, secopExecution, secopModifications, secopProcesses } from "../src/db/schema/index.ts";
import { mapPilotContract, mapPilotProcess } from "../src/services/ingestion/secop-contract-record.ts";
import { contractRow, contractSource, querySecop, readMatchingProcesses } from "../src/services/sources/secop.ts";
import { readSecopEvidence } from "../src/services/sources/secop-evidence.ts";
import { pilotLimit } from "../src/services/sources/secop-scope.ts";
import { escapeSocrataString, resolveTerritorialStorageOptions } from "../src/lib/territorial-storage.ts";

const maxRows = 50_000;
const fields = Object.keys(contractRow.shape).join(",");
const countRowSchema = z.object({
  registros: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative()),
});

type SizeSnapshot = {
  databaseBytes: string;
  contractsTotalBytes: string;
  contractsHeapBytes: string;
  contractsIndexBytes: string;
  contractsToastBytes: string;
  processesTotalBytes: string;
  modificationsTotalBytes: string;
  executionTotalBytes: string;
};

async function getSizeSnapshot(client: PGlite): Promise<SizeSnapshot> {
  const result = await client.query<SizeSnapshot>(`
    SELECT
      pg_total_relation_size('public.secop_ii_processes')::text AS "processesTotalBytes",
      pg_total_relation_size('public.secop_ii_modifications')::text AS "modificationsTotalBytes",
      pg_total_relation_size('public.secop_ii_execution_rows')::text AS "executionTotalBytes",
      pg_database_size(current_database())::text AS "databaseBytes",
      pg_total_relation_size('public.secop_ii_contracts')::text AS "contractsTotalBytes",
      pg_relation_size('public.secop_ii_contracts')::text AS "contractsHeapBytes",
      pg_indexes_size('public.secop_ii_contracts')::text AS "contractsIndexBytes",
      pg_total_relation_size((
        SELECT reltoastrelid::regclass
        FROM pg_class
        WHERE oid = 'public.secop_ii_contracts'::regclass
      ))::text AS "contractsToastBytes"
  `);
  return result.rows[0];
}

async function main() {
  delete process.env.SOCRATA_APP_TOKEN;
  delete process.env.DATOS_GOV_CLAVE_ID;
  delete process.env.DATOS_GOV_CLAVE_SECRETA;

  const { values } = parseArgs({
    options: {
      scope: { type: "string" },
      department: { type: "string" },
      from: { type: "string" },
      until: { type: "string" },
      "with-evidence": { type: "boolean" },
      "with-processes": { type: "boolean" },
      "expected-rows": { type: "string" },
    },
  });
  const options = resolveTerritorialStorageOptions({
    scope: values.scope,
    department: values.department,
    from: values.from,
    until: values.until,
    expectedRows: values["expected-rows"],
  });
  const department = options.department;
  const escapedDepartment = escapeSocrataString(department);
  const from = options.from;
  const until = options.until;
  const expectedRows = options.expectedRows;
  const where = `departamento = '${escapedDepartment}' AND fecha_de_firma >= '${from}T00:00:00' AND fecha_de_firma < '${until}T00:00:00'`;

  const countRows = z.array(countRowSchema).length(1).parse(await querySecop(contractSource, {
    $select: "count(*) as registros",
    $where: where,
  }));
  if (expectedRows !== undefined && countRows[0].registros !== expectedRows) {
    throw new Error(`El conteo de origen cambió: se esperaban ${expectedRows} filas y se recibieron ${countRows[0].registros}.`);
  }
  if (countRows[0].registros >= maxRows) {
    throw new Error(`El alcance alcanza el límite Socrata de ${maxRows} filas; no se puede certificar que la descarga esté completa.`);
  }
  if (countRows[0].registros === 0) {
    throw new Error("El origen devolvió cero contratos; verifica la etiqueta y la ventana antes de medir.");
  }

  const withProcesses = values["with-processes"];
  if ((withProcesses || values["with-evidence"]) && countRows[0].registros > pilotLimit) {
    throw new Error("La medición con procesos o evidencia requiere una ventana dentro del tope del piloto.");
  }

  const rows = z.array(contractRow).parse(await querySecop(contractSource, {
    $select: fields,
    $where: where,
    $order: "fecha_de_firma,id_contrato",
    $limit: String(countRows[0].registros + 1),
  }));
  if (rows.length !== countRows[0].registros) {
    throw new Error(`Descarga incompleta: el conteo informó ${countRows[0].registros} filas y la consulta devolvió ${rows.length}.`);
  }
  if (rows.some((row) => {
    const day = row.fecha_de_firma.slice(0, 10);
    return row.departamento !== department || day < from || day >= until;
  })) {
    throw new Error("La descarga contiene contratos fuera del alcance; no se midió.");
  }
  const uniqueIds = new Set(rows.map(({ id_contrato }) => id_contrato)).size;
  if (uniqueIds !== rows.length) throw new Error("La respuesta contiene IDs de contrato repetidos; no se midió.");

  const client = new PGlite();
  try {
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: resolve("drizzle") });
    const before = await getSizeSnapshot(client);

    const processIds = new Set<string>();
    let linkedContracts = 0;
    for (let offset = 0; offset < rows.length; offset += 100) {
      const batch = rows.slice(offset, offset + 100);
      const matches = withProcesses ? await readMatchingProcesses(batch) : [];
      const byContract = new Map(matches.map((row) => [row.id_contrato, row.id_del_proceso]));
      for (const row of matches) processIds.add(row.id_del_proceso);
      linkedContracts += byContract.size;
      const processes = [...new Map(matches.map((row) => [row.id_del_proceso, mapPilotProcess(row)])).values()];
      if (processes.length) await db.insert(secopProcesses).values(processes).onConflictDoNothing();
      await db.insert(secopContracts).values(batch.map((row) => mapPilotContract(row, byContract.get(row.id_contrato) ?? null)));
    }

    const sample = values["with-evidence"] ? rows.slice(0, 100) : [];
    const evidence = sample.length ? await readSecopEvidence(sample.map(({ id_contrato }) => id_contrato)) : undefined;
    if (evidence?.modifications.size) {
      const records = [...evidence.modifications.values()];
      for (let offset = 0; offset < records.length; offset += 100) {
        await db.insert(secopModifications).values(records.slice(offset, offset + 100));
      }
    }
    if (evidence?.executions.size) {
      const records = [...evidence.executions.values()];
      for (let offset = 0; offset < records.length; offset += 100) {
        await db.insert(secopExecution).values(records.slice(offset, offset + 100));
      }
    }

    const after = await getSizeSnapshot(client);
    const stored = await client.query<{ rows: string; uniqueIds: string }>(`
      SELECT COUNT(*)::text AS rows, COUNT(DISTINCT id)::text AS "uniqueIds"
      FROM public.secop_ii_contracts
    `);
    const storedCount = stored.rows[0];
    if (Number(storedCount.rows) !== rows.length || Number(storedCount.uniqueIds) !== uniqueIds) {
      throw new Error("La conciliación de la tabla local no coincide con la descarga; no se publicaron métricas.");
    }

    console.log(JSON.stringify({
      source: "Datos Abiertos Colombia · SECOP II contratos · jbjy-vk9h",
      department,
      window: { from, untilExclusive: until },
      sourceRows: rows.length,
      uniqueContractIds: uniqueIds,
      loadedRows: Number(storedCount.rows),
      databaseBytesBefore: before.databaseBytes,
      databaseBytesAfter: after.databaseBytes,
      databaseBytesDelta: (BigInt(after.databaseBytes) - BigInt(before.databaseBytes)).toString(),
      contractsRelationBytesBefore: before.contractsTotalBytes,
      contractsRelationBytesAfter: after.contractsTotalBytes,
      contractsRelationBytesDelta: (BigInt(after.contractsTotalBytes) - BigInt(before.contractsTotalBytes)).toString(),
      contractsHeapBytesAfter: after.contractsHeapBytes,
      contractsIndexBytesAfter: after.contractsIndexBytes,
      contractsToastBytesAfter: after.contractsToastBytes,
      ...(withProcesses ? {
        linkedContracts,
        uniqueProcessIds: processIds.size,
        processesRelationBytesDelta: (BigInt(after.processesTotalBytes) - BigInt(before.processesTotalBytes)).toString(),
      } : {}),
      ...(evidence ? {
        evidenceSampleContracts: sample.length,
        modifications: evidence.modifications.size,
        executionRows: evidence.executions.size,
        modificationsRelationBytesDelta: (BigInt(after.modificationsTotalBytes) - BigInt(before.modificationsTotalBytes)).toString(),
        executionRelationBytesDelta: (BigInt(after.executionTotalBytes) - BigInt(before.executionTotalBytes)).toString(),
      } : {}),
      limits: [
        "PGlite en memoria sin dataDir; no se escribe en Neon ni se persiste la descarga.",
        withProcesses
          ? "Incluye contratos SECOP II, procesos vinculados e índices."
          : "Incluye contratos SECOP II y sus índices; processId queda null.",
        evidence ? "La evidencia cubre hasta los primeros 100 contratos por firma e ID. Excluye checkpoint."
          : "Excluye modificaciones, ejecución y checkpoint.",
        "Bytes lógicos PostgreSQL local, no almacenamiento facturable de Neon ni garantía de producción.",
      ],
    }, null, 2));
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof z.ZodError
    ? "Las opciones o la respuesta de SECOP son inválidas; no se midió."
    : error instanceof Error ? error.message : "No se pudo completar la medición local.";
  console.error(message);
  process.exitCode = 1;
});
