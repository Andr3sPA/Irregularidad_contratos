import { sql } from "drizzle-orm";
import { connectDatabase } from "../src/db/client.ts";

try {
  const result = await connectDatabase().execute<{ ok: number }>(sql`select 1 as ok`);
  if (Number(result.rows[0]?.ok) !== 1) throw new Error("Resultado inesperado.");
  console.log("Conexión PostgreSQL verificada con SELECT 1.");
} catch {
  console.error("No se pudo verificar PostgreSQL. Revisa DATABASE_URL y la conectividad.");
  process.exitCode = 1;
}
