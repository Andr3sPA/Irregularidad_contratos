import { describe, expect, it, vi } from "vitest";
import { assertSecopWindowRetained, SecopRetentionError } from "../../src/services/ingestion/secop-retention";
import { importPilot } from "../../src/services/ingestion/secop-pilot";

vi.mock("../../src/services/ingestion/secop-retention", async (importOriginal) => ({
  ...await importOriginal<typeof import("../../src/services/ingestion/secop-retention")>(),
  secopRetentionCutoff: "2026-01-12",
}));

describe("retención de la ingesta SECOP II", () => {
  it("acepta un inicio en el corte y el modo sin corte", () => {
    expect(() => assertSecopWindowRetained("2026-01-12", "2026-01-12")).not.toThrow();
    expect(() => assertSecopWindowRetained("2026-01-01", null)).not.toThrow();
  });

  it("rechaza un corte imposible y una ventana que lo cruza", () => {
    expect(() => assertSecopWindowRetained("2026-01-01", "2026-02-30")).toThrow();
    expect(() => assertSecopWindowRetained("2026-01-11", "2026-01-12")).toThrow(SecopRetentionError);
  });

  it("bloquea el alcance vencido incluso cuando se solicita reiniciar el checkpoint", async () => {
    await expect(importPilot(1, true, { scope: "antioquia", restart: true })).rejects.toThrow(SecopRetentionError);
  });
});
