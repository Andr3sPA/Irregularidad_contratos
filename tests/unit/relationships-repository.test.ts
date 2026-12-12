import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { expect, it, vi } from "vitest";
import { secopContracts } from "../../src/db/schema";
import { readRelationships } from "../../src/repositories/relationships";

const { connectDatabase } = vi.hoisted(() => ({ connectDatabase: vi.fn() }));
vi.mock("../../src/db/client", () => ({ connectDatabase }));
vi.mock("../../src/lib/public-aggregate-cache", () => ({
  cachePublicAggregate: (_key: string, query: unknown) => query,
}));

it("counts all contracts once for each featured entity and preserves reach across entities", async () => {
  const client = new PGlite();
  try {
    const db = drizzle(client);
    connectDatabase.mockReturnValue(db);
    await migrate(db, { migrationsFolder: "drizzle" });
    const contracts = [
      ["A", "S"], ["A", "S"], ["A", "T"], ["A", "T"], ["A", null],
      ["B", "S"], ["C", "S"],
    ] as const;
    await db.insert(secopContracts).values(contracts.map(([entityCode, supplierCode], index) => ({
      id: "C" + index, entityCode, supplierCode, entityName: entityCode, department: "Atlántico",
      modality: "Directa", signedAt: "2026-01-12 00:00:00", sourceUrl: "https://example.invalid",
    })));

    const { pairs, suppliers } = await readRelationships();
    expect(pairs).toEqual(["S", "T"].map((supplier_code) => ({
      entity_code: "A", entity_name: "A", supplier_code, contracts: 2, entity_total: 5, leading_modality: "Directa",
    })));
    expect(suppliers).toEqual([{ supplier_code: "S", entities: 3, contracts: 4 }]);
  } finally {
    await client.close();
  }
}, 30_000);
