import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { expect, it, vi } from "vitest";
import { secopContracts, secopModifications } from "../../src/db/schema";
import { readRiskExplorer } from "../../src/repositories/risk";
import { riskRules } from "../../src/services/risk-engine/rules";

const { connectDatabase } = vi.hoisted(() => ({ connectDatabase: vi.fn() }));
vi.mock("../../src/db/client", () => ({ connectDatabase }));
vi.mock("../../src/lib/public-aggregate-cache", () => ({
  cachePublicAggregate: (_key: string, query: unknown) => query,
}));

it("counts all repeated signals while returning only the top 20 sets of evidence", async () => {
  const client = new PGlite();
  try {
    const db = drizzle(client);
    connectDatabase.mockReturnValue(Object.assign(db, { batch: (queries: PromiseLike<unknown>[]) => Promise.all(queries) }));
    await migrate(db, { migrationsFolder: "drizzle" });
    const ids = Array.from({ length: 21 }, (_, index) => "C" + String(index).padStart(2, "0"));
    await db.insert(secopContracts).values(ids.map((id) => ({
      id, entityCode: "ENTITY", department: "Atlántico", signedAt: "2026-01-12 00:00:00", sourceUrl: "https://example.invalid",
    })));
    await db.insert(secopModifications).values([
      ...ids.flatMap((contractId) => [3, 1, 2].map((number) => ({
        id: contractId + "-" + number, contractId, kind: riskRules.modifications.kind,
      }))),
      { id: "C20-4", contractId: "C20", kind: riskRules.modifications.kind },
      { id: "C20-other", contractId: "C20", kind: "Otro" },
    ]);

    const result = await readRiskExplorer();
    expect(result.repeatedTotal).toBe(21);
    expect(result.repeated.map(({ id }) => id)).toEqual(["C20", ...ids.slice(0, 19)]);
    expect(result.repeated[0].eventIds).toEqual(["C20-1", "C20-2", "C20-3", "C20-4"]);
    expect(result.modificationEvents).toBe(65);
  } finally {
    await client.close();
  }
}, 30_000);
