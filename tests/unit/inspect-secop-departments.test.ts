import { afterEach, expect, it, vi } from "vitest";

const { querySecop } = vi.hoisted(() => ({ querySecop: vi.fn() }));
vi.mock("../../src/services/sources/secop.ts", () => ({
  contractSource: "jbjy-vk9h",
  querySecop,
}));

const originalArgv = process.argv;
const originalExitCode = process.exitCode;

afterEach(() => {
  process.argv = originalArgv;
  process.exitCode = originalExitCode;
  vi.restoreAllMocks();
  querySecop.mockReset();
  vi.resetModules();
});

it("filters by exact department and escapes SoQL string quotes", async () => {
  process.argv = ["node", "inspect-secop-departments", "--from=2026-01-12", "--until=2026-01-19", "--department=O'Brien"];
  querySecop.mockResolvedValue([{ departamento: "O'Brien", registros: "3" }]);
  const log = vi.spyOn(console, "log").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).toHaveBeenCalledExactlyOnceWith("jbjy-vk9h", expect.objectContaining({
    $where: "fecha_de_firma >= '2026-01-12T00:00:00' AND fecha_de_firma < '2026-01-19T00:00:00' AND departamento = 'O''Brien'",
  }));
  expect(log).toHaveBeenCalledWith(expect.stringContaining("departamento O'Brien"));
});

it("rejects an empty department before querying Socrata", async () => {
  process.argv = ["node", "inspect-secop-departments", "--month=2026-01", "--department=   "];
  const error = vi.spyOn(console, "error").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).not.toHaveBeenCalled();
  expect(process.exitCode).toBe(1);
  expect(error).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("Respuesta territorial inesperada"));
});
