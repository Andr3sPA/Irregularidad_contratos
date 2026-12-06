import { describe, expect, it } from "vitest";
import { contractDateRangeLink, contractPageLink, monthlyContractsLink, parseContractSearch } from "../../src/lib/contract-search";

describe("buscador de contratos", () => {
  it("acepta un ID exacto válido y rechaza patrones o valores repetidos", () => {
    const idContrato = "CO1.PCCNTR.12345";
    expect(parseContractSearch({ idContrato })).toMatchObject({ success: true, data: { idContrato } });
    expect(parseContractSearch({ idContrato: "%CO1%" }).success).toBe(false);
    expect(parseContractSearch({ idContrato: [idContrato, idContrato] }).success).toBe(false);
  });

  it("enlaza el día completo de firma", () => {
    expect(contractDateRangeLink("2026-01-12", "2026-01-12")).toBe("/contratos?desde=2026-01-12&hasta=2026-01-12");
  });

  it.each([["2024-02", "29"], ["2026-02", "28"], ["2026-12", "31"]])("enlaza todas las fechas de %s", (month, end) => {
    expect(monthlyContractsLink(month)).toBe(`/contratos?desde=${month}-01&hasta=${month}-${end}`);
  });

  it("normaliza los filtros compartibles y conserva el orden al paginar", () => {
    const parsed = parseContractSearch({ q: "  hospital  ", departamento: "Antioquia", orden: "antiguos" });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const link = new URL(contractPageLink(parsed.data, "2026-01-02 03:04:05.123|CO1.TEST"), "https://example.com");
    expect(parseContractSearch(Object.fromEntries(link.searchParams))).toMatchObject({
      success: true, data: { q: "hospital", departamento: "Antioquia", orden: "antiguos", cursor: "2026-01-02 03:04:05.123|CO1.TEST" },
    });
  });

  it("rechaza filtros repetidos, parámetros inválidos y fechas invertidas", () => {
    expect(parseContractSearch({ q: ["a", "b"] }).success).toBe(false);
    expect(parseContractSearch({ cursor: "invalido" }).success).toBe(false);
    expect(parseContractSearch({ cursor: "2026-02-29 03:04:05|CO1.TEST" }).success).toBe(false);
    expect(parseContractSearch({ cursor: "2026-01-09 25:00:00|CO1.TEST" }).success).toBe(false);
    expect(parseContractSearch({ minimo: "-10" }).success).toBe(false);
    expect(parseContractSearch({ desde: "2026-01-09", hasta: "2026-01-01" }).success).toBe(false);
  });

  it("compara rangos de valor sin perder precisión decimal", () => {
    const minimo = "999999999999999999.000002";
    expect(parseContractSearch({ minimo, maximo: "999999999999999999.000001" }).success).toBe(false);
    expect(parseContractSearch({ minimo, maximo: "999999999999999999.000003" }).success).toBe(true);
    expect(parseContractSearch({ minimo: "0001.0", maximo: "1" }).success).toBe(true);
    expect(parseContractSearch({ minimo: "uno", maximo: "1" }).success).toBe(false);
  });

  it("admite toda la precisión de los importes de SECOP II", () => {
    const minimo = "999999999999999999999999999999.000000000002";
    const maximo = "999999999999999999999999999999.000000000003";
    expect(parseContractSearch({ minimo, maximo })).toMatchObject({ success: true, data: { minimo, maximo } });
    expect(parseContractSearch({ minimo: maximo, maximo: minimo }).success).toBe(false);
    expect(parseContractSearch({ minimo: "1.0000000000001" }).success).toBe(false);
    expect(parseContractSearch({ minimo: "1".repeat(31) }).success).toBe(false);
  });
});
