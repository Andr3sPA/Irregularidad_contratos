import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  unstable_cache: vi.fn((load: (...args: unknown[]) => Promise<unknown>) => (...args: unknown[]) => load(...args)),
}));

import { cachePublicAggregate } from "../../src/lib/public-aggregate-cache";
import { unstable_cache } from "next/cache";

describe("caché de agregados públicos", () => {
  it("conserva argumentos y usa TTL de 300 segundos", async () => {
    const cached = cachePublicAggregate("perfil-prueba", async (kind: string, id: string) => `${kind}:${id}`);
    await expect(cached("entidades", "9001")).resolves.toBe("entidades:9001");
    expect(unstable_cache).toHaveBeenCalledWith(
      expect.any(Function),
      ["rastro-publico", "perfil-prueba"],
      { revalidate: 300 },
    );
  });
});
