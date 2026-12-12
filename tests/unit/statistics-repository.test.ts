import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { expect, it, vi } from "vitest";
import { secopContracts } from "../../src/db/schema";
import { readStatistics } from "../../src/repositories/statistics";

const { connectDatabase } = vi.hoisted(() => ({ connectDatabase: vi.fn() }));
vi.mock("../../src/db/client", () => ({ connectDatabase }));
vi.mock("../../src/lib/public-aggregate-cache", () => ({
  cachePublicAggregate: (_key: string, query: unknown) => query,
}));

it("keeps the overall summary separate from the daily distribution", async () => {
  const client = new PGlite();
  try {
    const db = drizzle(client);
    connectDatabase.mockReturnValue(Object.assign(db, { batch: (queries: PromiseLike<unknown>[]) => Promise.all(queries) }));
    await migrate(db, { migrationsFolder: "drizzle" });
    expect(await readStatistics()).toMatchObject({
      summary: { total: 0, reportedAmount: null, amountsPresent: 0 }, daily: [], monthly: [],
    });
    const contracts = [
      ["2026-02-01", "0.02"], ["2026-01-31", "10.01"], ["2026-01-31", null],
    ] as const;
    await db.insert(secopContracts).values(contracts.map(([day, publishedValue], index) => ({
      id: "C" + index, entityCode: "A", department: "Atlántico", signedAt: day + " 15:00:00",
      sourceUrl: "https://example.invalid", publishedValue,
    })));
    expect(await readStatistics()).toMatchObject({
      summary: { total: 3, reportedAmount: "10.03", amountsPresent: 2 },
      daily: [{ label: "2026-01-31", total: 2 }, { label: "2026-02-01", total: 1 }],
      monthly: [{ label: "2026-01", total: 2 }, { label: "2026-02", total: 1 }],
    });
  } finally {
    await client.close();
  }
}, 30_000);
