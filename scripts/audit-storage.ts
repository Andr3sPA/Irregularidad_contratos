import { sql } from "drizzle-orm";
import { connectDatabase } from "../src/db/client.ts";

try {
  const db = connectDatabase();
  const [database, tables, coverage] = await db.batch([
    db.execute<{ bytes: string }>(sql`select pg_database_size(current_database())::text as bytes`),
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
      group by 1, 2
      order by 1, 2
    `),
  ]);

  console.log(`Tamaño lógico de PostgreSQL: ${database.rows[0]?.bytes} bytes.`);
  console.log("Tablas del esquema público (las filas son estimadas):");
  console.table(tables.rows);
  console.log("Cobertura local de SECOP II por sede de la entidad y mes de firma:");
  console.table(coverage.rows);
} catch {
  console.error("No se pudo auditar el almacenamiento. Revisa la conexión y el permiso de lectura de SECOP II.");
  process.exitCode = 1;
}
