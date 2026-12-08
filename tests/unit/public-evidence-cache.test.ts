import { describe, expect, it, vi } from "vitest";

const { cachePublicAggregate } = vi.hoisted(() => ({
  cachePublicAggregate: vi.fn((key: string, load: (contractId: string) => Promise<unknown[]>, revalidate: number) =>
    Object.assign((contractId: string) => load(contractId), { key, revalidate })),
}));

vi.mock("../../src/lib/public-aggregate-cache.ts", () => ({ cachePublicAggregate }));

import { cacheSanctionsLookup } from "../../src/lib/public-evidence-cache";

describe("caché de evidencia pública", () => {
  it("usa una clave fija y TTL de 300 segundos para sanciones de contrato", async () => {
    const load = vi.fn(async (contractId: string) => [{
      id_contrato: contractId,
      tipo_de_sancion: "Multa",
      estado: "A la espera de aprobación",
      numero_de_version: "2",
      numero_de_acto: "Resolución 123",
    }]);
    const cached = cacheSanctionsLookup(load);

    await expect(cached("CO1.PCCNTR.123")).resolves.toEqual([{
      id_contrato: "CO1.PCCNTR.123",
      tipo_de_sancion: "Multa",
      estado: "A la espera de aprobación",
      numero_de_version: "2",
      numero_de_acto: "Resolución 123",
    }]);
    expect(cachePublicAggregate).toHaveBeenCalledWith(
      "contract-sanctions",
      load,
      300,
    );
  });

  it("permite un TTL explícito para pruebas operativas", () => {
    const load = vi.fn(async () => []);
    cacheSanctionsLookup(load, 60);
    expect(cachePublicAggregate).toHaveBeenCalledWith(
      "contract-sanctions",
      load,
      60,
    );
  });
});
