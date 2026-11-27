import { describe, expect, it } from "vitest";
import { assertStorageBudget, StorageBudgetError } from "../../src/services/ingestion/storage-budget";

describe("corte de almacenamiento del piloto", () => {
  it("permite una base por debajo del umbral", () => {
    expect(() => assertStorageBudget(799_999_999)).not.toThrow();
  });

  it("pausa en el umbral y por encima", () => {
    expect(() => assertStorageBudget(800_000_000)).toThrow(StorageBudgetError);
    expect(() => assertStorageBudget(800_000_001)).toThrow(StorageBudgetError);
  });

  it("rechaza una medición no verificable", () => {
    expect(() => assertStorageBudget(NaN)).toThrow("No fue posible verificar");
  });
});
