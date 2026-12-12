import { z } from "zod";
import { contractAmountPattern, contractAmountScale } from "./contract-amount";
import { isPublicCode } from "./public-contract";

const text = z.string().trim().max(120).optional().default("");
const date = z.iso.date().or(z.literal("")).optional().default("");
const amount = z.string().regex(contractAmountPattern).or(z.literal("")).optional().default("");

function scaledAmount(value: string) {
  const [integer, fraction = ""] = value.split(".");
  return BigInt(integer + fraction.padEnd(contractAmountScale, "0"));
}
const cursorTimestamp = z.iso.datetime({ local: true });
const cursor = z.string()
  .regex(/^(?!0000)\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d{1,3})?\|[A-Za-z0-9_.-]{1,100}$/)
  .refine((value) => cursorTimestamp.safeParse(value.split("|", 1)[0].replace(" ", "T")).success)
  .optional();
export const searchSchema = z.object({
  q: text, idContrato: text.refine((value) => !value || isPublicCode(value)), entidad: text, codigoEntidad: text, proveedor: text, departamento: text, departamentoExacto: text, municipio: text, municipioExacto: text,
  modalidad: text, estado: text, categoria: text,
  desde: date, hasta: date, minimo: amount, maximo: amount,
  orden: z.enum(["recientes", "antiguos"]).optional().default("recientes"),
  cursor,
}).refine(({ desde, hasta }) => !desde || !hasta || desde <= hasta, {
  path: ["hasta"], message: "La fecha final debe ser igual o posterior a la inicial.",
}).refine(({ minimo, maximo }) => !minimo || !maximo || scaledAmount(minimo) <= scaledAmount(maximo), {
  path: ["maximo"], message: "El valor máximo debe ser igual o mayor al mínimo.",
  when: ({ value }) => z.object({ minimo: amount, maximo: amount }).safeParse(value).success,
})
  .refine(({ departamento, departamentoExacto }) => !departamento || !departamentoExacto)
  .refine(({ departamentoExacto, municipio, municipioExacto }) => !municipioExacto || Boolean(departamentoExacto && !municipio));

export type ContractSearch = z.output<typeof searchSchema>;
export const parseContractSearch = (params: Record<string, string | string[] | undefined>) => searchSchema.safeParse(params);
export const contractPageSize = 20;

export function contractRangeError(error: z.ZodError | undefined) {
  return error?.issues.find(({ code, path }) => code === "custom" && (path[0] === "hasta" || path[0] === "maximo"))?.message;
}

export function contractQueryString(filters: ContractSearch, cursor: string | undefined) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value && key !== "cursor") params.set(key, value);
  }
  if (cursor) params.set("cursor", cursor);
  return params.toString();
}

export function contractPageLink(filters: ContractSearch, nextCursor?: string) {
  return "/contratos?" + contractQueryString(filters, nextCursor);
}

export function territorialContractsLink(department: string, from: string, until: string) {
  return contractDateRangeLink(from, until, department);
}

export function contractDateRangeLink(from: string, until: string, department?: string) {
  return "/contratos?" + new URLSearchParams({
    ...(department === undefined ? {} : { departamentoExacto: department }),
    desde: from.slice(0, 10),
    hasta: until.slice(0, 10),
  });
}

export function monthlyContractsLink(month: string) {
  const first = month + "-01";
  const last = new Date(first + "T00:00:00Z");
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  return contractDateRangeLink(first, last.toISOString());
}
