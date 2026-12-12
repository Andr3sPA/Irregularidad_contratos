import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { expect, it, vi } from "vitest";
import { secopContracts } from "../../src/db/schema";
import { readCoverage } from "../../src/repositories/coverage";

const { connectDatabase } = vi.hoisted(() => ({ connectDatabase: vi.fn() }));
vi.mock("../../src/db/client", () => ({ connectDatabase }));
vi.mock("../../src/lib/public-aggregate-cache", () => ({
  cachePublicAggregate: (_key: string, query: unknown) => query,
}));

it("counts distinct signing days and preserves gaps and exact timestamps per department", async () => {
  const client = new PGlite();
  try {
    const db = drizzle(client);
    connectDatabase.mockReturnValue(db);
    await migrate(db, { migrationsFolder: "drizzle" });
    expect(await readCoverage()).toEqual([]);
    const signatures = [
      ["Atlántico", "2026-01-12 09:30:00.125"],
      ["Atlántico", "2026-01-12 12:00:00"],
      ["Atlántico", "2026-01-14 16:30:00"],
      ["Santander", "2026-01-13 11:00:00"],
    ];
    await db.insert(secopContracts).values(signatures.map(([department, signedAt], index) => ({
      id: "C" + index, entityCode: "A", department, signedAt, sourceUrl: "https://example.invalid",
    })));
    expect(await readCoverage()).toEqual([
      { department: "Atlántico", total: 3, observedDays: 2, calendarDays: 3, first: "2026-01-12 09:30:00.125", last: "2026-01-14 16:30:00" },
      { department: "Santander", total: 1, observedDays: 1, calendarDays: 1, first: "2026-01-13 11:00:00", last: "2026-01-13 11:00:00" },
    ]);
  } finally {
    await client.close();
  }
}, 30_000);
