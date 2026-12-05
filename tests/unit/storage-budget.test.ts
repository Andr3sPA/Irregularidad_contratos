import { describe, expect, it } from "vitest";
import { assertStorageBudget, fitsStorageBudget, secopBatchReserveBytes, StorageBudgetError } from "../../src/services/ingestion/storage-budget";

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

it("pausa antes del límite si el siguiente lote consumiría el margen operativo", () => {
  expect(() => assertStorageBudget(798_999_999, secopBatchReserveBytes)).not.toThrow();
  expect(() => assertStorageBudget(799_000_000, secopBatchReserveBytes)).toThrow(StorageBudgetError);
  expect(() => assertStorageBudget(10, -1)).toThrow("Margen de almacenamiento inválido");
});

it("evalúa mediciones exactas del informe de almacenamiento", () => {
  expect(fitsStorageBudget(BigInt(798_999_999), secopBatchReserveBytes)).toBe(true);
  expect(fitsStorageBudget(BigInt(799_000_000), secopBatchReserveBytes)).toBe(false);
  expect(fitsStorageBudget(BigInt("9007199254740993"), secopBatchReserveBytes)).toBe(false);
});
