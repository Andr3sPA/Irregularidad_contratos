import { afterEach, expect, it, vi } from "vitest";

const { delay } = vi.hoisted(() => ({ delay: vi.fn(() => Promise.resolve()) }));
vi.mock("node:timers/promises", () => ({ setTimeout: delay }));

import { querySecop } from "../../src/services/sources/secop";

afterEach(() => {
  delay.mockClear();
  vi.unstubAllGlobals();
});

it("reintenta HTTP 429 y una falla de red antes de obtener datos", async () => {
  const fetch = vi.fn().mockResolvedValueOnce(new Response(null, { status: 429, headers: { "Retry-After": "0" } }))
    .mockRejectedValueOnce(new DOMException("Tiempo agotado", "TimeoutError"))
    .mockResolvedValueOnce(Response.json([]));
  vi.stubGlobal("fetch", fetch);
  await expect(querySecop("jbjy-vk9h", { $limit: "1" })).resolves.toEqual([]);
  expect(fetch).toHaveBeenCalledTimes(3);
});

it("reintenta una respuesta exitosa con JSON inválido", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response("{", { status: 200 }))
    .mockResolvedValueOnce(Response.json([{ id_contrato: "TEST.1" }]));
  vi.stubGlobal("fetch", fetch);

  await expect(querySecop("jbjy-vk9h", { $limit: "1" })).resolves.toEqual([{ id_contrato: "TEST.1" }]);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(delay).toHaveBeenCalledWith(500);
});

it("informa el JSON inválido tras agotar los reintentos", async () => {
  const fetch = vi.fn().mockImplementation(() => new Response("{", { status: 200 }));
  vi.stubGlobal("fetch", fetch);

  await expect(querySecop("jbjy-vk9h", { $limit: "1" }))
    .rejects.toThrow("Socrata jbjy-vk9h: respuesta JSON no válida.");
  expect(fetch).toHaveBeenCalledTimes(3);
  expect(delay.mock.calls).toEqual([[500], [1000]]);
});

it("limita una espera 429 excesiva y continúa con la siguiente tentativa", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 429, headers: { "Retry-After": "6" } }))
    .mockResolvedValueOnce(Response.json([{ id_contrato: "TEST.1" }]));
  vi.stubGlobal("fetch", fetch);

  await expect(querySecop("jbjy-vk9h", { $limit: "1" })).resolves.toEqual([{ id_contrato: "TEST.1" }]);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(delay).toHaveBeenCalledWith(5000);
});

it("detiene la corrida tras agotar los reintentos ante la caída de la fuente", async () => {
  const fetch = vi.fn().mockImplementation(() => Promise.resolve(new Response(null, { status: 503 })));
  vi.stubGlobal("fetch", fetch);
  await expect(querySecop("jbjy-vk9h", { $limit: "1" })).rejects.toThrow("HTTP 503");
  expect(fetch).toHaveBeenCalledTimes(3);
});
