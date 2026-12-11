import { afterEach, describe, expect, it, vi } from "vitest";
import { contractRow, readMatchingProcesses, readPilotPage, readSanctionsForContract } from "../../src/services/sources/secop";

import { resolvePilotScope } from "../../src/services/sources/secop-scope";
import { importPilot } from "../../src/services/ingestion/secop-pilot";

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

  it("conserva el checkpoint de Antioquia y separa los departamentos de una misma semana", () => {
    expect(resolvePilotScope("antioquia").checkpoint).toBe("secop-ii-antioquia-2026-01-v1");
    expect(resolvePilotScope("caldas").checkpoint).not.toBe(resolvePilotScope("quindio").checkpoint);
    expect(resolvePilotScope("risaralda")).toMatchObject({ department: "Risaralda", from: "2026-01-12", until: "2026-01-19" });
    expect(resolvePilotScope("risaralda").checkpoint).not.toBe(resolvePilotScope("caldas").checkpoint);
    expect(resolvePilotScope("bogota")).toMatchObject({
      checkpoint: "secop-ii-bogota-2026-01-12_2026-01-19-v1",
      department: "Distrito Capital de Bogotá",
      from: "2026-01-12",
      until: "2026-01-19",
    });
  });

  it("aplica las fronteras de la semana y mantiene el desempate por ID al reanudar", async () => {
    const signedAt = "2026-01-12T00:00:00.000";
    const fetch = vi.fn().mockResolvedValue(Response.json([{ ...example, departamento: "Quindío", fecha_de_firma: signedAt, id_contrato: "TEST.CONTRACT.2" }]));
    vi.stubGlobal("fetch", fetch);
    await expect(readPilotPage(25, { signedAt, id: example.id_contrato }, "quindio")).resolves.toHaveLength(1);
    const url = fetch.mock.calls[0][0] as URL;
    const where = url.searchParams.get("$where");
    expect(where).toContain("departamento = 'Quindío'");
    expect(where).toContain("fecha_de_firma >= '2026-01-12T00:00:00'");
    expect(where).toContain("fecha_de_firma < '2026-01-19T00:00:00'");
    expect(where).toContain("fecha_de_firma = '2026-01-12T00:00:00.000' AND id_contrato > 'TEST.CONTRACT.1'");
  });

  it("filtra Bogotá por la sede exacta y mantiene el límite de la ventana", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json([{
      ...example,
      departamento: "Distrito Capital de Bogotá",
      fecha_de_firma: "2026-01-12T00:00:00.000",
    }]));
    vi.stubGlobal("fetch", fetch);

    await expect(readPilotPage(25, undefined, "bogota")).resolves.toHaveLength(1);
    const url = fetch.mock.calls[0][0] as URL;
    expect(url.searchParams.get("$where")).toContain("departamento = 'Distrito Capital de Bogotá'");
    expect(url.searchParams.get("$where")).toContain("fecha_de_firma >= '2026-01-12T00:00:00'");
    expect(url.searchParams.get("$where")).toContain("fecha_de_firma < '2026-01-19T00:00:00'");
  });

  it("rechaza filas de otro departamento y excluye el extremo final de la ventana", async () => {
    const end = "2026-01-19T00:00:00.000";
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json([{ ...example, fecha_de_firma: "2026-01-12T00:00:00.000" }]))
      .mockResolvedValueOnce(Response.json([{ ...example, departamento: "Caldas", fecha_de_firma: end }]));
    vi.stubGlobal("fetch", fetch);
    await expect(readPilotPage(25, undefined, "caldas")).rejects.toThrow("fuera del alcance");
    await expect(readPilotPage(25, undefined, "caldas")).rejects.toThrow("fuera del alcance");
    await expect(readPilotPage(25, { signedAt: end, id: example.id_contrato }, "caldas")).rejects.toThrow("cursor");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["valle", "Valle del Cauca"],
    ["atlantico", "Atlántico"],
    ["cundinamarca", "Cundinamarca"],
    ["santander", "Santander"],
  ] as const)(
    "consulta %s en la misma semana del piloto", async (scope, departamento) => {
      const fetch = vi.fn().mockResolvedValue(Response.json([{
        ...example, departamento, fecha_de_firma: "2026-01-12T00:00:00.000",
      }]));
      vi.stubGlobal("fetch", fetch);
      await expect(readPilotPage(25, undefined, scope)).resolves.toHaveLength(1);
      const where = (fetch.mock.calls[0][0] as URL).searchParams.get("$where");
      expect(where).toContain(`departamento = '${departamento}'`);
      expect(where).toContain("fecha_de_firma >= '2026-01-12T00:00:00'");
      expect(where).toContain("fecha_de_firma < '2026-01-19T00:00:00'");
    },
  );

  it.each(["bogota", "valle", "atlantico", "cundinamarca", "santander"] as const)("rechaza escrituras en el alcance de evaluación %s", async (scope) => {
    await expect(importPilot(1, true, { scope })).rejects.toThrow("solo para evaluación de lectura");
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

  it("consulta sanciones oficiales por contrato sin incluir datos personales", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json([{
      id_contrato: "TEST.CONTRACT.1",
      fecha_evento: "2026-01-12T00:00:00.000",
      tipo_de_sancion: "Multa",
      estado: "A la espera de aprobación",
      numero_de_version: "2",
      fecha_carga: "2026-01-13T00:00:00.000",
      numero_de_acto: "Resolución 123",
      nombre_proveedor_objeto_de: "Dato personal excluido",
    }]));
    vi.stubGlobal("fetch", fetch);

    await expect(readSanctionsForContract("TEST.CONTRACT.1")).resolves.toMatchObject([{
      id_contrato: "TEST.CONTRACT.1",
      tipo_de_sancion: "Multa",
      estado: "A la espera de aprobación",
      numero_de_version: "2",
    }]);
    const url = fetch.mock.calls[0][0] as URL;
    expect(url.pathname).toBe("/resource/it5q-hg94.json");
    expect(url.searchParams.get("$where")).toBe("id_contrato = 'TEST.CONTRACT.1'");
    expect(url.searchParams.get("$select")).not.toContain("nombre_proveedor");
  });

  it("rechaza registros de sanciones que no correspondan al contrato solicitado", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([{
      id_contrato: "OTHER.CONTRACT",
      tipo_de_sancion: "Multa",
    }])));
    await expect(readSanctionsForContract("TEST.CONTRACT.1")).rejects.toThrow("fuera del contrato solicitado");
  });
});
