import { afterEach, describe, expect, it, vi } from "vitest";
import { contractRow, readMatchingProcesses, readPilotPage } from "../../src/services/sources/secop";

const example = {
  id_contrato: "TEST.CONTRACT.1",
  codigo_entidad: "TEST.ENTITY.1",
  departamento: "Antioquia",
  fecha_de_firma: "2026-01-02T03:04:05.123",
  valor_del_contrato: "9007199254740993.01",
  urlproceso: { url: "https://community.secop.gov.co/Public/Tendering/OpportunityDetail/Index?noticeUID=TEST" },
};

afterEach(() => vi.unstubAllGlobals());

describe("piloto SECOP II", () => {
  it("preserva la precisión y descarta campos fuera de la proyección", () => {
    const parsed = contractRow.parse({ ...example, documento_proveedor: "ejemplo-privado" });
    expect(parsed.valor_del_contrato).toBe(example.valor_del_contrato);
    expect(parsed).not.toHaveProperty("documento_proveedor");
    expect(parsed.ultima_actualizacion).toBeUndefined();
    expect(contractRow.safeParse({ ...example, urlproceso: { url: "https://example.com/" } }).success).toBe(false);
  });

  it("ordena por fecha e ID y solicita solo los campos permitidos", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json([example]));
    vi.stubGlobal("fetch", fetch);
    await readPilotPage(25, { signedAt: example.fecha_de_firma, id: example.id_contrato });
    const url = fetch.mock.calls[0][0] as URL;
    expect(url.searchParams.get("$order")).toBe("fecha_de_firma,id_contrato");
    expect(url.searchParams.get("$where")).toContain("id_contrato > 'TEST.CONTRACT.1'");
    expect(url.searchParams.get("$select")).not.toContain("documento_proveedor");
  });

  it("rechaza páginas duplicadas y conserva solo un proceso inequívoco de la misma entidad", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json([example, example]));
    vi.stubGlobal("fetch", fetch);
    await expect(readPilotPage(25)).rejects.toThrow("duplicados");
    const contract = contractRow.parse(example);
    const process = { id_contrato: contract.id_contrato, id_del_proceso: "TEST.PROCESS.1", codigo_entidad: contract.codigo_entidad };
    fetch.mockResolvedValueOnce(Response.json([process, process]));
    await expect(readMatchingProcesses([contract])).resolves.toEqual([]);
    fetch.mockResolvedValueOnce(Response.json([{ ...process, codigo_entidad: "OTHER" }]));
    await expect(readMatchingProcesses([contract])).resolves.toEqual([]);
    fetch.mockResolvedValueOnce(Response.json([process]));
    await expect(readMatchingProcesses([contract])).resolves.toMatchObject([{ id_del_proceso: process.id_del_proceso }]);
  });
});
