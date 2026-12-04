import { PgDialect } from "drizzle-orm/pg-core";
import { afterEach, expect, it, vi } from "vitest";

const { execute } = vi.hoisted(() => ({ execute: vi.fn() }));
vi.mock("../../src/db/client.ts", () => ({ connectDatabase: () => ({ execute }) }));

const report = {
  territorios: [{ departamento: "Risaralda", restantes: "1", primera_firma_restante: "2026-02-01" }],
  procesos_sin_referencias_restantes: "0",
};
const originalArgv = process.argv;
const originalExitCode = process.exitCode;

afterEach(() => {
  process.argv = originalArgv;
  process.exitCode = originalExitCode;
  vi.restoreAllMocks();
  execute.mockReset();
  vi.resetModules();
});

it.each(["Risaralda", null])("exporta el alcance %s en una sola línea JSON", async (department) => {
  const args = ["node", "preview-retention", "--before=2026-02-01", "--json"];
  if (department) args.push("--department=" + department);
  process.argv = args;
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  execute.mockResolvedValue({ rows: [report] });

  await import("../../scripts/preview-retention.ts");

  expect(execute).toHaveBeenCalledTimes(1);
  const { params } = new PgDialect().sqlToQuery(execute.mock.calls[0][0]);
  expect(params.filter((value) => value === "Risaralda")).toHaveLength(department ? 2 : 0);
  expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
    corte: "2026-02-01", departamento: department, ...report,
  }));
});

it("rechaza un corte inválido antes de consultar PostgreSQL", async () => {
  process.argv = ["node", "preview-retention", "--before=2026-02-30", "--json"];
  const error = vi.spyOn(console, "error").mockImplementation(() => {});

  await import("../../scripts/preview-retention.ts");

  expect(execute).not.toHaveBeenCalled();
  expect(process.exitCode).toBe(1);
  expect(error).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("--before=AAAA-MM-DD"));
});
