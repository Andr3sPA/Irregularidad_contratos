import { describe, expect, it } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import { secopExecution, secopModifications } from "../../src/db/schema";
import { changedByImport } from "../../src/services/ingestion/changed-by-import";

describe("upserts de importación sin cambios", () => {
  it("omite la actualización de modificaciones idénticas, incluidos valores nulos", () => {
    const { setWhere } = changedByImport(secopModifications, {
      id: "MOD.1",
      contractId: "CONTRACT.1",
      kind: null,
      registeredAt: null,
    });
    const query = new PgDialect().sqlToQuery(setWhere);

    expect(query.sql).toContain('row("secop_ii_modifications"."contract_id", "secop_ii_modifications"."kind", "secop_ii_modifications"."registered_at")');
    expect(query.sql).toContain("is distinct from row(excluded.");
    expect(query.sql).not.toContain('"secop_ii_modifications"."id"');
  });

  it("compara todos los campos importados de ejecución", () => {
    const { setWhere } = changedByImport(secopExecution, {
      id: "EXEC.1",
      contractId: "CONTRACT.1",
      kind: null,
      createdAt: null,
      expectedAt: null,
      deliveredAt: null,
      expectedProgress: null,
      reportedProgress: null,
    });
    const query = new PgDialect().sqlToQuery(setWhere);

    expect(query.sql).toContain(
      'row("secop_ii_execution_rows"."contract_id", "secop_ii_execution_rows"."kind", "secop_ii_execution_rows"."created_at", "secop_ii_execution_rows"."expected_at", "secop_ii_execution_rows"."delivered_at", "secop_ii_execution_rows"."expected_progress", "secop_ii_execution_rows"."reported_progress")',
    );
    expect(query.sql).toContain("is distinct from row(excluded.");
  });
});
