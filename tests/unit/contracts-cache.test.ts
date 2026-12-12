import { expect, it, vi } from "vitest";
import { searchSchema } from "../../src/lib/contract-search";
import { listContracts } from "../../src/repositories/contracts";

const { select } = vi.hoisted(() => ({ select: vi.fn() }));
vi.mock("../../src/db/client", () => ({ connectDatabase: () => ({ select }) }));
vi.mock("../../src/lib/public-aggregate-cache", () => ({
  cachePublicAggregate: (_key: string, load: (order: string) => Promise<unknown>) => {
    const cache = new Map<string, Promise<unknown>>();
    return (order: string) => {
      if (!cache.has(order)) cache.set(order, load(order));
      return cache.get(order);
    };
  },
}));

it("reuses each unfiltered sort and bypasses the cache for filters, cursors and CSV", async () => {
  const limit = vi.fn().mockResolvedValue([]);
  select.mockReturnValue({ from: () => ({ where: () => ({ orderBy: () => ({ limit }) }) }) });
  const recent = searchSchema.parse({});
  const oldest = searchSchema.parse({ orden: "antiguos" });

  await listContracts(recent);
  await listContracts(recent);
  await listContracts(oldest);
  await listContracts(oldest);
  expect(select).toHaveBeenCalledTimes(2);

  const filtered = searchSchema.parse({ departamentoExacto: "Atlántico" });
  const next = searchSchema.parse({ cursor: "2026-01-12 00:00:00|CO1.1" });
  await listContracts(filtered);
  await listContracts(filtered);
  await listContracts(next);
  await listContracts(recent, { exportCsv: true });
  expect(select).toHaveBeenCalledTimes(6);
  expect(limit).toHaveBeenLastCalledWith(20);
});
