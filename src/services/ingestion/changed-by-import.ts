import { getTableColumns, sql } from "drizzle-orm";
import { secopContracts, secopExecution, secopModifications, secopProcesses } from "../../db/schema/index.ts";

type ImportTable =
  | typeof secopContracts
  | typeof secopProcesses
  | typeof secopModifications
  | typeof secopExecution;

export function changedByImport(table: ImportTable, row: object) {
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
