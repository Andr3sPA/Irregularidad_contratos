import { afterEach, expect, it, vi } from "vitest";
import { querySecop } from "../../src/services/sources/secop";

afterEach(() => vi.unstubAllGlobals());

it("reintenta HTTP 429 y una falla de red antes de obtener datos", async () => {
  const fetch = vi.fn().mockResolvedValueOnce(new Response(null, { status: 429, headers: { "Retry-After": "0" } }))
    .mockRejectedValueOnce(new DOMException("Tiempo agotado", "TimeoutError"))
    .mockResolvedValueOnce(Response.json([]));
  vi.stubGlobal("fetch", fetch);
  await expect(querySecop("jbjy-vk9h", { $limit: "1" })).resolves.toEqual([]);
  expect(fetch).toHaveBeenCalledTimes(3);
});

it("detiene la corrida tras agotar los reintentos ante la caída de la fuente", async () => {
  const fetch = vi.fn().mockImplementation(() => Promise.resolve(new Response(null, { status: 503 })));
  vi.stubGlobal("fetch", fetch);
  await expect(querySecop("jbjy-vk9h", { $limit: "1" })).rejects.toThrow("HTTP 503");
  expect(fetch).toHaveBeenCalledTimes(3);
});
