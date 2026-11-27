import { sql } from "drizzle-orm";
import { connectDatabase } from "../../db/client.ts";

const databaseSizeLimit = 800_000_000;

export class StorageBudgetError extends Error {
  constructor(size: number) {
    super(`Importación pausada: PostgreSQL ocupa ${size} bytes y el límite operativo es ${databaseSizeLimit} bytes.`);
  }
}

export function assertStorageBudget(size: number) {
  if (!Number.isSafeInteger(size) || size < 0) throw new Error("No fue posible verificar el tamaño de PostgreSQL.");
  if (size >= databaseSizeLimit) throw new StorageBudgetError(size);
}

export async function checkStorageBudget(db: ReturnType<typeof connectDatabase>) {
  const result = await db.execute<{ size: string }>(sql`select pg_database_size(current_database())::text as size`);
  const size = Number(result.rows[0]?.size ?? NaN);
  assertStorageBudget(size);
  return size;
}
