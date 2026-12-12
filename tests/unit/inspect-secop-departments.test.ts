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

it.each([true, false])("inspects daily source volumes and rejects out-of-window days (valid: %s)", async (valid) => {
  process.argv = ["node", "inspect-secop-departments", "--scope=valle", "--by-day"];
  querySecop.mockResolvedValue([
    { dia: "2026-01-12T00:00:00.000", registros: "5000" },
    { dia: valid ? "2026-01-13" : "2026-01-19", registros: "5001" },
  ]);
  const table = vi.spyOn(console, "table").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).toHaveBeenCalledExactlyOnceWith("jbjy-vk9h", expect.objectContaining({
    $select: "date_trunc_ymd(fecha_de_firma) as dia,count(*) as registros",
    $group: "date_trunc_ymd(fecha_de_firma)",
    $where: expect.stringContaining("departamento = 'Valle del Cauca'"),
  }));
  if (valid) expect(table).toHaveBeenCalledExactlyOnceWith([
    { dia: "2026-01-12", registros: 5000, superaTopePiloto: false },
    { dia: "2026-01-13", registros: 5001, superaTopePiloto: true },
  ]);
  else {
    expect(table).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  }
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

it("reuses the registered territory and dates when checking IDs by scope", async () => {
  process.argv = ["node", "inspect-secop-departments", "--scope=atlantico", "--check-ids"];
  querySecop.mockResolvedValue([{ id_contrato: "CO1.1" }]);
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "table").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).toHaveBeenCalledExactlyOnceWith("jbjy-vk9h", expect.objectContaining({
    $select: "id_contrato",
    $where: "fecha_de_firma >= '2026-01-12T00:00:00' AND fecha_de_firma < '2026-01-19T00:00:00' AND departamento = 'Atlántico'",
  }));
});

it("rejects manual overrides of a registered scope before querying", async () => {
  process.argv = ["node", "inspect-secop-departments", "--scope=valle", "--department=Caldas"];
  const error = vi.spyOn(console, "error").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).not.toHaveBeenCalled();
  expect(process.exitCode).toBe(1);
  expect(error).toHaveBeenCalledWith(expect.stringContaining("Usa --scope sin"));
});

it("counts repeated contract IDs for an exact department window", async () => {
  process.argv = [
    "node",
    "inspect-secop-departments",
    "--from=2026-01-12",
    "--until=2026-01-19",
    "--department=O'Brien",
    "--check-ids",
  ];
  querySecop.mockResolvedValue([
    { id_contrato: "CO1.1" },
    { id_contrato: "CO1.1" },
    { id_contrato: "CO1.2" },
  ]);
  const table = vi.spyOn(console, "table").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).toHaveBeenCalledExactlyOnceWith("jbjy-vk9h", {
    $select: "id_contrato",
    $where: "fecha_de_firma >= '2026-01-12T00:00:00' AND fecha_de_firma < '2026-01-19T00:00:00' AND departamento = 'O''Brien'",
    $order: "id_contrato",
    $limit: "50000",
  });
  expect(table).toHaveBeenCalledExactlyOnceWith([{
    filasOrigen: 3,
    idsUnicos: 2,
    idsRepetidos: 1,
    filasDuplicadas: 1,
  }]);
});

it("requires a department and explicit window for ID checks", async () => {
  process.argv = ["node", "inspect-secop-departments", "--month=2026-01", "--check-ids"];
  const error = vi.spyOn(console, "error").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).not.toHaveBeenCalled();
  expect(process.exitCode).toBe(1);
  expect(error).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("--department y la ventana explícita"));
});

it("rejects ID results that reach the Socrata response limit", async () => {
  process.argv = [
    "node",
    "inspect-secop-departments",
    "--from=2026-01-12",
    "--until=2026-01-19",
    "--department=Bogotá",
    "--check-ids",
  ];
  querySecop.mockResolvedValue(Array.from({ length: 50_000 }, (_, index) => ({ id_contrato: `ID-${index}` })));
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const table = vi.spyOn(console, "table").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(process.exitCode).toBe(1);
  expect(error).toHaveBeenCalledExactlyOnceWith(expect.stringContaining("límite de 50.000 filas"));
  expect(table).not.toHaveBeenCalled();
});

it("plans bounded windows and isolates days that exceed the pilot limit", async () => {
  process.argv = ["node", "inspect-secop-departments", "--scope=bogota", "--plan-windows"];
  querySecop.mockResolvedValue([
    { dia: "2026-01-12", registros: "3000" },
    { dia: "2026-01-14", registros: "2000" },
    { dia: "2026-01-15", registros: "1" },
    { dia: "2026-01-16", registros: "5001" },
    { dia: "2026-01-18", registros: "100" },
  ]);
  vi.spyOn(console, "log").mockImplementation(() => {});
  const table = vi.spyOn(console, "table").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).toHaveBeenCalledTimes(1);
  expect(table).toHaveBeenCalledExactlyOnceWith([
    { desde: "2026-01-12", hastaExcluido: "2026-01-15", registros: 5000, superaTopePiloto: false },
    { desde: "2026-01-15", hastaExcluido: "2026-01-16", registros: 1, superaTopePiloto: false },
    { desde: "2026-01-16", hastaExcluido: "2026-01-17", registros: 5001, superaTopePiloto: true },
    { desde: "2026-01-18", hastaExcluido: "2026-01-19", registros: 100, superaTopePiloto: false },
  ]);
});

it("checks IDs for a subwindow with the official scope label", async () => {
  process.argv = [
    "node", "inspect-secop-departments", "--scope=bogota",
    "--from=2026-01-12", "--until=2026-01-13", "--check-ids",
  ];
  querySecop.mockResolvedValue([{ id_contrato: "CO1.1" }]);
  vi.spyOn(console, "log").mockImplementation(() => {});
  const table = vi.spyOn(console, "table").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).toHaveBeenCalledExactlyOnceWith("jbjy-vk9h", expect.objectContaining({
    $select: "id_contrato",
    $where: "fecha_de_firma >= '2026-01-12T00:00:00' AND fecha_de_firma < '2026-01-13T00:00:00' AND departamento = 'Distrito Capital de Bogotá'",
  }));
  expect(table).toHaveBeenCalledWith([{ filasOrigen: 1, idsUnicos: 1, idsRepetidos: 0, filasDuplicadas: 0 }]);
});

it("rejects a subwindow outside the scope without querying Socrata", async () => {
  process.argv = [
    "node", "inspect-secop-departments", "--scope=valle",
    "--from=2026-01-12", "--until=2026-01-20", "--check-ids",
  ];
  const error = vi.spyOn(console, "error").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).not.toHaveBeenCalled();
  expect(process.exitCode).toBe(1);
  expect(error).toHaveBeenCalledWith(expect.stringContaining("dentro del alcance"));
});

it("compares only regional candidates and shows labels absent from the source", async () => {
  process.argv = ["node", "inspect-secop-departments", "--candidates"];
  querySecop.mockResolvedValue([{ departamento: "Cundinamarca", registros: "3200" }]);
  vi.spyOn(console, "log").mockImplementation(() => {});
  const table = vi.spyOn(console, "table").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(querySecop).toHaveBeenCalledExactlyOnceWith("jbjy-vk9h", expect.objectContaining({
    $group: "departamento",
    $where: "fecha_de_firma >= '2026-01-12T00:00:00' AND fecha_de_firma < '2026-01-19T00:00:00' AND departamento IN ('Distrito Capital de Bogotá','Valle del Cauca','Atlántico','Cundinamarca','Santander')",
  }));
  expect(table).toHaveBeenCalledExactlyOnceWith([
    { alcance: "bogota", departamento: "Distrito Capital de Bogotá", registros: "sin coincidencias" },
    { alcance: "valle", departamento: "Valle del Cauca", registros: "sin coincidencias" },
    { alcance: "atlantico", departamento: "Atlántico", registros: "sin coincidencias" },
    { alcance: "cundinamarca", departamento: "Cundinamarca", registros: 3200 },
    { alcance: "santander", departamento: "Santander", registros: "sin coincidencias" },
  ]);
});

it("rejects an unexpected department in the candidate comparison", async () => {
  process.argv = ["node", "inspect-secop-departments", "--candidates"];
  querySecop.mockResolvedValue([{ departamento: "Antioquia", registros: "3200" }]);
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const table = vi.spyOn(console, "table").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(table).not.toHaveBeenCalled();
  expect(process.exitCode).toBe(1);
  expect(error).toHaveBeenCalledWith(expect.stringContaining("departamentos inesperados"));
});

it("exports the source, window and candidate results as a single JSON document", async () => {
  process.argv = ["node", "inspect-secop-departments", "--candidates", "--json"];
  querySecop.mockResolvedValue([{ departamento: "Santander", registros: "123" }]);
  const log = vi.spyOn(console, "log").mockImplementation(() => {});

  await import("../../scripts/inspect-secop-departments.ts");

  expect(log).toHaveBeenCalledTimes(1);
  expect(JSON.parse(log.mock.calls[0][0])).toMatchObject({
    dataset: "jbjy-vk9h",
    consultadoEn: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
    desde: "2026-01-12",
    hastaExcluido: "2026-01-19",
    candidatos: expect.arrayContaining([
      { alcance: "santander", departamento: "Santander", registros: 123 },
      { alcance: "cundinamarca", departamento: "Cundinamarca", registros: null },
    ]),
  });
});
