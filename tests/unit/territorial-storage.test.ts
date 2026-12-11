import { describe, expect, it } from "vitest";
import { escapeSocrataString, resolveTerritorialStorageOptions } from "../../src/lib/territorial-storage";

describe("medición territorial de almacenamiento", () => {
  it("usa la medición de Bogotá como predeterminado", () => {
    expect(resolveTerritorialStorageOptions({}))
      .toEqual({
        department: "Distrito Capital de Bogotá",
        from: "2026-01-12",
        until: "2026-01-19",
        expectedRows: undefined,
      });
  });

  it("acepta la ventana y el conteo esperado de Risaralda", () => {
    expect(resolveTerritorialStorageOptions({
      department: "Risaralda",
      from: "2026-01-12",
      until: "2026-01-19",
      expectedRows: "2956",
    }))
      .toEqual({
        department: "Risaralda",
        from: "2026-01-12",
        until: "2026-01-19",
        expectedRows: 2956,
      });
  });

  it("rechaza una ventana invertida y escapa comillas para SoQL", () => {
    expect(() => resolveTerritorialStorageOptions({
      department: "Bogotá",
      from: "2026-01-19",
      until: "2026-01-12",
    })).toThrow();
    expect(escapeSocrataString("San 'Andrés'")).toBe("San ''Andrés''");
  });

  it("reutiliza el alcance de Atlántico y mantiene el conteo esperado opcional", () => {
    expect(resolveTerritorialStorageOptions({ scope: "atlantico", expectedRows: "10" })).toEqual({
      department: "Atlántico", from: "2026-01-12", until: "2026-01-19", expectedRows: 10,
    });
  });

  it("rechaza alcances desconocidos, sobreescrituras y fechas imposibles", () => {
    expect(() => resolveTerritorialStorageOptions({ scope: "otro" })).toThrow("Valores válidos");
    expect(() => resolveTerritorialStorageOptions({ scope: "valle", until: "2026-01-20" })).toThrow("Usa --scope sin");
    expect(() => resolveTerritorialStorageOptions({ from: "2026-01-00" })).toThrow();
  });
});
