import { expect, it, vi } from "vitest";
import { importPilot } from "../../src/services/ingestion/secop-pilot";

const mocks = vi.hoisted(() => ({
  connectDatabase: vi.fn(),
  checkStorageBudget: vi.fn(),
  getCheckpoint: vi.fn(),
  advanceCheckpoint: vi.fn(),
  readPilotPage: vi.fn(),
  readMatchingProcesses: vi.fn(),
  assertSecopWindowRetained: vi.fn(),
}));

vi.mock("../../src/db/client.ts", () => ({
  connectDatabase: mocks.connectDatabase,
}));

vi.mock("../../src/db/schema/index.ts", () => ({
  secopContracts: {},
  secopProcesses: {},
}));

vi.mock("../../src/services/ingestion/storage-budget.ts", () => ({
  checkStorageBudget: mocks.checkStorageBudget,
  secopBatchReserveBytes: 1_000_000,
}));

vi.mock("../../src/services/ingestion/checkpoint.ts", () => ({
  getCheckpoint: mocks.getCheckpoint,
  advanceCheckpoint: mocks.advanceCheckpoint,
}));

vi.mock("../../src/services/ingestion/secop-retention.ts", () => ({
  secopRetentionCutoff: "2026-01-12",
  assertSecopWindowRetained: mocks.assertSecopWindowRetained,
}));

vi.mock("../../src/services/ingestion/changed-by-import.ts", () => ({
  changedByImport: vi.fn(),
}));

vi.mock("../../src/services/sources/secop-scope.ts", () => ({
  resolvePilotScope: () => ({ checkpoint: "antioquia:2026-01", from: "2026-01-01" }),
}));

vi.mock("../../src/services/sources/secop.ts", () => ({
  readPilotPage: mocks.readPilotPage,
  readMatchingProcesses: mocks.readMatchingProcesses,
}));

it("stops before reading a checkpoint or source page when storage is over budget", async () => {
  const db = {};
  const storageError = new Error("Importación pausada por presupuesto de almacenamiento.");
  mocks.connectDatabase.mockReturnValue(db);
  mocks.checkStorageBudget.mockRejectedValue(storageError);

  await expect(importPilot(1, true)).rejects.toBe(storageError);

  expect(mocks.checkStorageBudget).toHaveBeenCalledExactlyOnceWith(db, 1_000_000);
  expect(mocks.getCheckpoint).not.toHaveBeenCalled();
  expect(mocks.advanceCheckpoint).not.toHaveBeenCalled();
  expect(mocks.readPilotPage).not.toHaveBeenCalled();
  expect(mocks.readMatchingProcesses).not.toHaveBeenCalled();
});
