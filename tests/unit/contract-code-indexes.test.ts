import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";

describe("índices de códigos SECOP", () => {
  it("usa los índices de entidad y proveedor en búsquedas de perfil", async () => {
    const db = new PGlite();
    try {
      await db.exec(`
        create table secop_ii_contracts (
          id text primary key,
          entity_code text not null,
          supplier_code text,
          department text not null,
          signed_at timestamp not null
        );
        create index secop_ii_contracts_pilot_cursor
          on secop_ii_contracts(department, signed_at, id);
      `);
      await db.exec(await readFile(new URL("../../drizzle/0004_contract-code-indexes.sql", import.meta.url), "utf8"));
      await db.exec("set enable_seqscan = off");

      const entityPlan = await db.query<{ "QUERY PLAN": string }>(
        "explain (format text) select id from secop_ii_contracts where entity_code = 'E0042'",
      );
      const supplierPlan = await db.query<{ "QUERY PLAN": string }>(
        "explain (format text) select id from secop_ii_contracts where supplier_code = 'S0042'",
      );

      expect(entityPlan.rows.map((row) => row["QUERY PLAN"]).join("\n"))
        .toContain("secop_ii_contracts_entity_code");
      expect(supplierPlan.rows.map((row) => row["QUERY PLAN"]).join("\n"))
        .toContain("secop_ii_contracts_supplier_code");
    } finally {
      await db.close();
    }
  }, 30_000);
});
