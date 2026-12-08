import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";

describe("índices de códigos SECOP", () => {
  it("selecciona los índices de entidad y proveedor en consultas de perfil", async () => {
    const database = new PGlite();

    try {
      await database.exec(`
        create table secop_ii_contracts (
          id text primary key,
          reference text,
          signed_at timestamp not null,
          entity_name text,
          department text not null,
          modality text,
          entity_code text not null,
          supplier_code text
        )
      `);
      await database.exec(await readFile(
        new URL("../../drizzle/0004_contract-code-indexes.sql", import.meta.url),
        "utf8",
      ));
      await database.exec(`
        insert into secop_ii_contracts (
          id, reference, signed_at, entity_name, department, modality, entity_code, supplier_code
        )
        select
          i::text,
          null,
          timestamp '2026-01-01',
          null,
          'Antioquia',
          null,
          case when i <= 2 then 'entity-target' else 'entity-' || i::text end,
          case when i <= 2 then 'supplier-target'
            when i % 2 = 0 then null else 'supplier-' || i::text end
        from generate_series(1, 5000) as series(i)
      `);
      await database.exec("analyze secop_ii_contracts");

      const entityPlan = await database.query<{ "QUERY PLAN": string }>(`
        explain
        with profile_contracts as materialized (
          select id, reference, signed_at, entity_name, department, modality,
            supplier_code as peer_code
          from secop_ii_contracts
          where entity_code = 'entity-target'
        )
        select * from profile_contracts
      `);
      const supplierPlan = await database.query<{ "QUERY PLAN": string }>(`
        explain
        with profile_contracts as materialized (
          select id, reference, signed_at, entity_name, department, modality,
            entity_code as peer_code
          from secop_ii_contracts
          where supplier_code = 'supplier-target'
        )
        select * from profile_contracts
      `);

      expect(entityPlan.rows.map((row) => row["QUERY PLAN"]).join("\n"))
        .toContain("secop_ii_contracts_entity_code");
      expect(supplierPlan.rows.map((row) => row["QUERY PLAN"]).join("\n"))
        .toContain("secop_ii_contracts_supplier_code");
    } finally {
      await database.close();
    }
  }, 30_000);
});
