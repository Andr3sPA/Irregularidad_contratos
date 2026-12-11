import { setTimeout as delay } from "node:timers/promises";
import { z } from "zod";
import { contractAmountPattern } from "../../lib/contract-amount.ts";
import { resolvePilotScope, type PilotScopeName } from "./secop-scope.ts";

export const contractSource = "jbjy-vk9h";
export const processSource = "p6dx-8zbt";
export const sanctionsSource = "it5q-hg94";

const identifier = z.string().regex(/^[A-Za-z0-9_.-]{1,100}$/);
const localDate = z.iso.datetime({ local: true, precision: 3 }).refine((value) => !value.endsWith("Z"));
const optionalText = z.string().trim().optional().transform((value) => value || null);
const officialLink = z.object({ url: z.url() }).transform(({ url }) => url).refine((value) => {
  const url = new URL(value);
  return url.origin === "https://community.secop.gov.co" && !url.username && !url.password
    && url.pathname === "/Public/Tendering/OpportunityDetail/Index";
});

export const contractRow = z.object({
  id_contrato: identifier,
  referencia_del_contrato: optionalText,
  proceso_de_compra: optionalText,
  codigo_entidad: identifier,
  nombre_entidad: optionalText,
  codigo_proveedor: optionalText,
  departamento: z.string(),
  ciudad: optionalText,
  objeto_del_contrato: optionalText,
  estado_contrato: optionalText,
  modalidad_de_contratacion: optionalText,
  codigo_de_categoria_principal: optionalText,
  valor_del_contrato: z.string().regex(contractAmountPattern).optional(),
  fecha_de_firma: localDate,
  ultima_actualizacion: localDate.optional(),
  urlproceso: officialLink,
});

export const sanctionsRow = z.object({
  id_contrato: identifier,
  fecha_evento: localDate.optional(),
  tipo_de_sancion: optionalText,
  estado: optionalText,
  numero_de_version: z.union([z.string(), z.number()]).optional().transform((value) => value == null ? null : String(value)),
  fecha_carga: localDate.optional(),
  numero_de_acto: optionalText,
});
export type Sanction = z.output<typeof sanctionsRow>;

export const processRow = z.object({
  id_contrato: identifier,
  id_del_proceso: identifier,
  codigo_entidad: identifier,
  referencia_del_proceso: optionalText,
  urlproceso: z.unknown().optional().transform((value) => {
    const parsed = officialLink.safeParse(value);
    return parsed.success ? parsed.data : null;
  }),
});

export type Contract = z.output<typeof contractRow>;
type Process = z.output<typeof processRow>;
export type PilotCursor = { signedAt: string; id: string };

const contractFields = Object.keys(contractRow.shape).join(",");
const processFields = Object.keys(processRow.shape).join(",");

export async function querySecop(source: typeof contractSource | typeof processSource | typeof sanctionsSource | "f789-7hwg" | "cb9c-h8sn" | "mfmm-jqmq", params: Record<string, string>) {
  const url = new URL(`/resource/${source}.json`, "https://www.datos.gov.co");
  url.search = new URLSearchParams(params).toString();
  const headers = new Headers({ Accept: "application/json" });
  const token = process.env.SOCRATA_APP_TOKEN?.trim();
  if (token) headers.set("X-App-Token", token);
  const key = process.env.DATOS_GOV_CLAVE_ID?.trim();
  const secret = process.env.DATOS_GOV_CLAVE_SECRETA?.trim();
  if (key && secret) headers.set("Authorization", "Basic " + Buffer.from(key + ":" + secret).toString("base64"));

  for (let attempt = 0; attempt < 3; attempt++) {
    let response: Response;
    try {
      response = await fetch(url, { headers, redirect: "error", signal: AbortSignal.timeout(15_000) });
    } catch {
      if (attempt === 2) throw new Error(`Sin respuesta de Socrata para ${source}.`);
      await delay(500 * 2 ** attempt);
      continue;
    }
    if (response.ok) {
      try {
        return await response.json() as unknown;
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        if (attempt === 2) throw new Error(`Socrata ${source}: respuesta JSON no válida.`);
        await delay(500 * 2 ** attempt);
        continue;
      }
    }
    if (attempt === 2 || (response.status !== 429 && response.status < 500)) {
      throw new Error(`Socrata ${source}: HTTP ${response.status}.`);
    }
    const retryAfter = response.headers.get("Retry-After");
    const parsedWait = retryAfter
      ? (/^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now())
      : 0;
    const wait = Number.isFinite(parsedWait) ? Math.max(parsedWait, 0) : 0;
    await response.body?.cancel();
    const boundedWait = Math.min(Math.max(wait || 0, 500 * 2 ** attempt), 5000);
    await delay(boundedWait);
  }
  throw new Error("Consulta de Socrata sin resultado.");
}

export async function readPilotPage(limit: number, cursor?: PilotCursor, name: PilotScopeName = "antioquia") {
  const pageSize = z.number().int().min(1).max(100).parse(limit);
  const { department, from, until } = resolvePilotScope(name);
  const start = `${from}T00:00:00`;
  const end = `${until}T00:00:00`;
  let where = `departamento = '${department}' AND fecha_de_firma >= '${start}' AND fecha_de_firma < '${end}'`;
  if (cursor) {
    const date = localDate.parse(cursor.signedAt);
    const id = identifier.parse(cursor.id);
    if (date < start || date >= end) throw new Error("El cursor está fuera de la ventana de importación.");
    where += ` AND (fecha_de_firma > '${date}' OR (fecha_de_firma = '${date}' AND id_contrato > '${id}'))`;
  }
  const result = z.array(contractRow).safeParse(await querySecop(contractSource, {
    $where: where, $select: contractFields, $order: "fecha_de_firma,id_contrato", $limit: String(pageSize),
  }));
  if (!result.success) throw new Error("Socrata devolvió contratos con una estructura inesperada.");
  if (result.data.some((row) => row.departamento !== department || row.fecha_de_firma < start || row.fecha_de_firma >= end)) {
    throw new Error("Socrata devolvió un contrato fuera del alcance solicitado.");
  }
  if (new Set(result.data.map((row) => row.id_contrato)).size !== result.data.length) {
    throw new Error("El lote contiene IDs de contrato duplicados.");
  }
  return result.data;
}

export async function readSanctionsForContract(contractId: string) {
  const id = identifier.parse(contractId);
  const fields = Object.keys(sanctionsRow.shape).join(",");
  const result = z.array(sanctionsRow).safeParse(await querySecop(sanctionsSource, {
    $where: `id_contrato = '${id}'`,
    $select: fields,
    $order: "fecha_carga desc,numero_de_version desc",
    $limit: "100",
  }));
  if (!result.success) throw new Error("Socrata devolvió registros de sanciones con una estructura inesperada.");
  if (result.data.some((row) => row.id_contrato !== id)) {
    throw new Error("Socrata devolvió un registro de sanciones fuera del contrato solicitado.");
  }
  return result.data;
}

export async function readMatchingProcesses(contracts: Contract[]) {
  if (!contracts.length) return [];
  const ids = contracts.map(({ id_contrato }) => `'${identifier.parse(id_contrato)}'`).join(",");
  const response = z.array(z.unknown()).safeParse(await querySecop(processSource, {
    $where: `id_contrato in (${ids})`, $select: processFields, $limit: "1000",
  }));
  if (!response.success || response.data.length >= 1000) throw new Error("Respuesta de procesos incompleta.");
  const groups = new Map<string, Array<Process | null>>();
  for (const row of response.data) {
    const key = z.object({ id_contrato: identifier }).safeParse(row);
    if (!key.success) throw new Error("Proceso de SECOP II sin clave de contrato verificable.");
    const parsed = processRow.safeParse(row);
    const matches = groups.get(key.data.id_contrato) ?? [];
    matches.push(parsed.success ? parsed.data : null);
    groups.set(key.data.id_contrato, matches);
  }
  return contracts.flatMap((contract) => {
    const matches = groups.get(contract.id_contrato);
    const match = matches?.[0];
    return matches?.length === 1 && match?.codigo_entidad === contract.codigo_entidad ? [match] : [];
  });
}
