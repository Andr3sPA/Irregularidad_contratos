import { expect, it } from "vitest";
import { contractCsv } from "../../src/lib/contract-csv";

it("conserva acentos y separadores y trata fórmulas como texto", () => {
  expect(contractCsv([["Comuna, Medellín", 'Una "cita"', " =1+1", null, "17.25"]]))
    .toBe("\uFEFF\"Comuna, Medellín\",\"Una \"\"cita\"\"\",\"' =1+1\",\"\",\"17.25\"\r\n");
});
