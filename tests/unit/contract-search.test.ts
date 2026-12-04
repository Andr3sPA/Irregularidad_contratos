import { describe, expect, it } from "vitest";
import { contractPageLink, parseContractSearch } from "../../src/lib/contract-search";

describe("buscador de contratos", () => {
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
});
