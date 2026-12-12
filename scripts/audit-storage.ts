import { parseArgs } from "node:util";
import { sql } from "drizzle-orm";
import { connectDatabase } from "../src/db/client.ts";
import { databaseSizeLimit, fitsStorageBudget, secopBatchReserveBytes } from "../src/services/ingestion/storage-budget.ts";

function storageBudget(bytes: string) {
  if (!/^\d+$/.test(bytes)) throw new Error("Tamaño lógico inválido.");
  return {
    limite_bytes: String(databaseSizeLimit),
    reserva_por_lote_bytes: String(secopBatchReserveBytes),
    admite_lote: fitsStorageBudget(BigInt(bytes), secopBatchReserveBytes),
  };
}

const databaseSize = sql`select pg_database_size(current_database())::text as bytes`;

try {
  const { values } = parseArgs({ options: { json: { type: "boolean" }, "budget-only": { type: "boolean" } } });
  const db = connectDatabase();
  if (values["budget-only"]) {
    const database = await db.execute<{ bytes: string }>(databaseSize);
    const bytes = database.rows[0]?.bytes;
    const budget = storageBudget(bytes);
    const remaining = BigInt(databaseSizeLimit) - BigInt(bytes);
    console.log(JSON.stringify({
      bytes_logicos: bytes,
      margen_hasta_limite_bytes: String(remaining > BigInt(0) ? remaining : BigInt(0)),
      presupuesto_operativo: budget,
    }));
  } else {
    const [database, tables, coverage] = await db.batch([
      db.execute<{ bytes: string }>(databaseSize),
      db.execute(sql`
        select c.relname as tabla,
               pg_total_relation_size(c.oid)::text as bytes_totales,
               pg_indexes_size(c.oid)::text as bytes_indices,
               greatest(c.reltuples, 0)::bigint::text as filas_estimadas
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind in ('r', 'm')
        order by pg_total_relation_size(c.oid) desc, c.relname
      `),
      db.execute(sql`
        select coalesce(department, '(sin dato)') as departamento,
               coalesce(to_char(date_trunc('month', signed_at), 'YYYY-MM'), '(sin fecha)') as mes,
               count(*)::text as contratos
        from secop_ii_contracts
        group by department, date_trunc('month', signed_at)
        order by departamento, mes
      `),
    ]);

    const bytes = database.rows[0].bytes;
    const budget = storageBudget(bytes);
    if (values.json) {
      console.log(JSON.stringify({ bytes_logicos: bytes, presupuesto_operativo: budget, tablas: tables.rows, cobertura: coverage.rows }));
    } else {
      console.log(`Tamaño lógico de PostgreSQL: ${bytes} bytes.`);
      console.log(`Límite operativo: ${databaseSizeLimit} bytes. Reserva por lote: ${secopBatchReserveBytes} bytes.`);
      console.log(budget.admite_lote ? "El tamaño medido admite un lote de SECOP II." : "El tamaño medido requiere pausar la ingesta de SECOP II.");
      console.log("Tablas del esquema público (las filas son estimadas):");
      console.table(tables.rows);
      console.log("Cobertura local de SECOP II por sede de la entidad y mes de firma:");
      console.table(coverage.rows);
    }
  }
} catch (error) {
  const invalidOptions = error instanceof TypeError && "code" in error && typeof error.code === "string" && error.code.startsWith("ERR_PARSE_ARGS");
  console.error(invalidOptions ? "Usa el comando sin opciones o añade --json o --budget-only."
    : "No se pudo auditar el almacenamiento. Revisa la conexión y el permiso de lectura de SECOP II.");
  process.exitCode = 1;
}
