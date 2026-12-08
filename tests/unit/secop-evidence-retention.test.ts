import { drizzle } from "drizzle-orm/pg-proxy";
import { afterEach, expect, it, vi } from "vitest";

const { query, connectDatabase } = vi.hoisted(() => ({ query: vi.fn(), connectDatabase: vi.fn() }));
vi.mock("../../src/db/client.ts", () => ({ connectDatabase }));
vi.mock("../../src/services/ingestion/secop-retention.ts", async (importOriginal) => ({
  ...await importOriginal<typeof import("../../src/services/ingestion/secop-retention.ts")>(),
  secopRetentionCutoff: "2026-01-12",
}));

const originalArgv = process.argv;
const originalExitCode = process.exitCode;

afterEach(() => {
  process.argv = originalArgv;
  process.exitCode = originalExitCode;
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.resetModules();
});

it("bloquea escrituras de una ventana vencida antes de conectar", async () => {
  process.argv = ["node", "import-secop-evidence", "--scope=antioquia", "--apply"];
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  await import("../../scripts/import-secop-evidence.ts");
  expect(connectDatabase).not.toHaveBeenCalled();
  expect(error).toHaveBeenCalledWith(expect.stringContaining("antes del corte de retención 2026-01-12"));
  expect(process.exitCode).toBe(1);
}, 30000);

it.each([true, false])("respeta el modo de escritura %s al validar un cursor sin alcance", async (apply) => {
  process.argv = ["node", "import-secop-evidence", "--after=CO1.TEST"];
  if (apply) process.argv.push("--apply");
  connectDatabase.mockReturnValue(drizzle(query));
  query.mockResolvedValue({ rows: [] });
  query.mockResolvedValueOnce({ rows: [["2026-01-12 00:00:00"]] }).mockResolvedValueOnce({ rows: [] });
  vi.spyOn(console, "log").mockImplementation(() => {});

  await import("../../scripts/import-secop-evidence.ts");

  expect(query.mock.calls.length).toBeGreaterThanOrEqual(2);
  for (const [statement, params] of query.mock.calls) {
    if (apply) {
      expect(statement).toMatch(/"signed_at" >= \$\d+::date/);
      expect(params).toContain("2026-01-12");
    } else {
      expect(statement).not.toContain("::date");
    }
  }
});
