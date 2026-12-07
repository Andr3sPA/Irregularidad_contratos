import { describe, expect, it } from "vitest";
import { contractRow } from "../../src/services/sources/secop";
import { mapPilotContract } from "../../src/services/ingestion/secop-contract-record";

describe("mapeo de contratos al esquema del piloto", () => {
  it("preserva los campos importados y asigna el proceso conciliado", () => {
    const row = contractRow.parse({
      id_contrato: "CO1.PCCNTR.TEST",
      codigo_entidad: "ENTIDAD.1",
      departamento: "Distrito Capital de Bogotá",
      fecha_de_firma: "2026-01-12T00:00:00.000",
      urlproceso: {
        url: "https://community.secop.gov.co/Public/Tendering/OpportunityDetail/Index",
      },
    });

    expect(mapPilotContract(row, "PROCESO.1")).toEqual({
      id: "CO1.PCCNTR.TEST",
      reference: null,
      sourceProcessReference: null,
      processId: "PROCESO.1",
      entityCode: "ENTIDAD.1",
      entityName: null,
      supplierCode: null,
      department: "Distrito Capital de Bogotá",
      municipality: null,
      subject: null,
      status: null,
      modality: null,
      category: null,
      publishedValue: null,
      signedAt: "2026-01-12T00:00:00.000",
      sourceUpdatedAt: null,
      sourceUrl: "https://community.secop.gov.co/Public/Tendering/OpportunityDetail/Index",
    });
  });
});
