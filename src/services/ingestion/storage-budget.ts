import { sql } from "drizzle-orm";
import { connectDatabase } from "../../db/client.ts";

export const databaseSizeLimit = 800_000_000;
export const secopBatchReserveBytes = 1_000_000;

export function fitsStorageBudget(size: bigint, reserve: number) {
  return size + BigInt(reserve) < BigInt(databaseSizeLimit);
}

export class StorageBudgetError extends Error {
  constructor(size: number, reserve: number) {
    super(`Importación pausada: PostgreSQL ocupa ${size} bytes, el margen para el lote es ${reserve} bytes y el límite operativo es ${databaseSizeLimit} bytes.`);
  }
}

export function assertStorageBudget(size: number, reserve = 0) {
  if (!Number.isSafeInteger(size) || size < 0) throw new Error("No fue posible verificar el tamaño de PostgreSQL.");
  if (!Number.isSafeInteger(reserve) || reserve < 0) throw new Error("Margen de almacenamiento inválido.");
  if (!fitsStorageBudget(BigInt(size), reserve)) throw new StorageBudgetError(size, reserve);
}

export async function checkStorageBudget(db: ReturnType<typeof connectDatabase>, reserve = 0) {
  const result = await db.execute<{ size: string }>(sql`select pg_database_size(current_database())::text as size`);
  const size = Number(result.rows[0]?.size ?? NaN);
  assertStorageBudget(size, reserve);
  return size;
}
