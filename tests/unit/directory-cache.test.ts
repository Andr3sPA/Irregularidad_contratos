import { drizzle } from "drizzle-orm/pg-proxy";
import { expect, it, vi } from "vitest";
import { readDirectory } from "../../src/repositories/profiles";

const { cachedCall, query } = vi.hoisted(() => ({ cachedCall: vi.fn(), query: vi.fn() }));
vi.mock("next/cache", () => ({
  unstable_cache: (load: (...args: unknown[]) => unknown, keys: string[]) => (...args: unknown[]) => {
    cachedCall(keys, args);
    return load(...args);
  },
}));
vi.mock("../../src/db/client", () => ({ connectDatabase: () => drizzle(query) }));

it("solo guarda las portadas sin filtros de ambos directorios", async () => {
  query.mockResolvedValue({ rows: [] });

  await readDirectory("entidades", "", "");
  await readDirectory("proveedores", "", "");
  await readDirectory("entidades", "Alcaldía", "");
  await readDirectory("proveedores", "", "P.123");

  expect(cachedCall.mock.calls).toEqual([
    [["rastro-publico", "directory-first-page-v1"], ["entidades"]],
    [["rastro-publico", "directory-first-page-v1"], ["proveedores"]],
  ]);
  expect(query).toHaveBeenCalledTimes(4);
  expect(query.mock.calls[2][1]).toContain("%Alcaldía%");
  expect(query.mock.calls[3][1]).toContain("P.123");
});
