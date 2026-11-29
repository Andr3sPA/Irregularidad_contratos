import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  unstable_cache: vi.fn((load: (...args: unknown[]) => Promise<unknown>, keyParts: string[], options: { revalidate: number }) => {
    return Object.assign((...args: unknown[]) => load(...args), { keyParts, revalidate: options.revalidate });
  }),
}));

import { cachePublicAggregate } from "../../src/lib/public-aggregate-cache";

describe("caché de agregados públicos", () => {
  it("conserva argumentos y usa TTL de 300 segundos", () => {
    const cached = cachePublicAggregate("perfil-prueba", async (kind: string, id: string) => `${kind}:${id}`);
    expect(cached("entidades", "9001")).resolves.toBe("entidades:9001");
    expect(cached).toMatchObject({
      keyParts: ["rastro-publico", "perfil-prueba"],
      revalidate: 300,
    });
  });
});
