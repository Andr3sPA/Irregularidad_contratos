import { describe, expect, it } from "vitest";
import { evaluateCompleteness, evaluateModifications } from "../../src/services/risk-engine/rules";

describe("reglas del piloto", () => {
  it("mantiene cero como valor reportado y detecta texto vacío", () => {
    const contract = { subject: "Objeto", modality: "Modalidad", status: "Estado", publishedValue: "0" };
    expect(evaluateCompleteness(contract)).toEqual({ triggered: false, absent: [] });
    expect(evaluateCompleteness({ ...contract, subject: "  " })).toEqual({ triggered: true, absent: ["Objeto contractual"] });
    expect(evaluateCompleteness({ ...contract, publishedValue: null })).toEqual({ triggered: true, absent: ["Valor reportado"] });
  });

  it("cuenta eventos únicos y aplica el umbral inclusivo de tres", () => {
    expect(evaluateModifications([])).toMatchObject({ triggered: false, count: 0 });
    expect(evaluateModifications(["1", "1", "2"])).toEqual({ triggered: false, count: 2, eventIds: ["1", "2"] });
    expect(evaluateModifications(["1", "2", "3"])).toMatchObject({ triggered: true, count: 3 });
  });
});
