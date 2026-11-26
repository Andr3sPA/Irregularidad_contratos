import { parseArgs } from "node:util";
import { z } from "zod";
import { connectDatabase } from "../src/db/client.ts";
import { secopOneRows } from "../src/db/schema/index.ts";
import { querySecop } from "../src/services/sources/secop.ts";

const dateField = "fecha_de_firma_del_contrato";
const id = z.string().regex(/^[A-Za-z0-9_.~-]{1,100}$/);
const decimal = z.string().regex(/^\d{1,30}(?:\.\d{1,12})?$/).nullish();
const rowSchema = z.object({
  fila: id,
  uid: z.string().min(1),
  id_adjudicacion: z.string().nullish(),
  numero_de_constancia: z.string().nullish(),
  numero_de_contrato: z.string().nullish(),
  estado_del_proceso: z.string().nullish(),
  moneda: z.string().nullish(),
  cuantia_contrato: decimal,
  valor_total_de_adiciones: decimal,
  valor_contrato_con_adiciones: decimal,
  fecha_de_firma_del_contrato: z.iso.datetime({ local: true, precision: 3 }).refine((value) => !value.endsWith("Z")),
  ruta_proceso_en_secop_i: z.object({ url: z.url() }).nullish(),
});
const fields = [":id as fila", ...Object.keys(rowSchema.shape).filter((field) => field !== "fila")].join(",");
const pilot = "departamento_entidad = 'Antioquia' AND fecha_de_firma_del_contrato >= '2026-01-01T00:00:00' AND fecha_de_firma_del_contrato < '2026-02-01T00:00:00'";

try {
  const { values } = parseArgs({ options: { limit: { type: "string", default: "25" }, apply: { type: "boolean" } } });
  const limit = Number(values.limit);
  if (!/^\d+$/.test(values.limit) || !Number.isSafeInteger(limit) || limit < 1 || limit > 5000) {
    throw new Error("Límite inválido.");
  }
  const db = values.apply ? connectDatabase() : undefined;
  const seen = new Set<string>();
  let cursor: z.output<typeof rowSchema> | undefined;
  while (seen.size < limit) {
    const after = cursor ? ` AND (${dateField} > '${cursor.fecha_de_firma_del_contrato}' OR (${dateField} = '${cursor.fecha_de_firma_del_contrato}' AND :id > '${cursor.fila}'))` : "";
    const response = z.array(rowSchema).safeParse(await querySecop("f789-7hwg", {
      $select: fields, $where: pilot + after, $order: dateField + ",:id", $limit: String(Math.min(100, limit - seen.size)),
    }));
    if (!response.success) {
      const fieldsWithErrors = new Set(response.error.issues.map((issue) => String(issue.path.at(-1))));
      console.error("Campos SECOP I con tipos inesperados:", [...fieldsWithErrors].join(", "));
      throw new Error("Respuesta inesperada de SECOP I.");
    }
    if (!response.data.length) break;
    const batch = response.data.map((row) => {
      if (seen.has(row.fila)) throw new Error("SECOP I repitió una fila.");
      seen.add(row.fila);
      const url = row.ruta_proceso_en_secop_i ? new URL(row.ruta_proceso_en_secop_i.url) : null;
      const official = url?.origin === "https://www.contratos.gov.co" && !url.username && !url.password
        && url.pathname === "/consultas/detalleProceso.do";
      return {
        rowId: row.fila, uid: row.uid, awardId: row.id_adjudicacion, notice: row.numero_de_constancia,
        reference: row.numero_de_contrato, status: row.estado_del_proceso, currency: row.moneda,
        initialValue: row.cuantia_contrato, additionsValue: row.valor_total_de_adiciones,
        totalValue: row.valor_contrato_con_adiciones, signedAt: row.fecha_de_firma_del_contrato,
        sourceUrl: official ? url.href : null,
      };
    });
    if (db) await db.insert(secopOneRows).values(batch).onConflictDoNothing();
    cursor = response.data.at(-1);
  }
  console.log({ rows: seen.size, cutoff: cursor?.fecha_de_firma_del_contrato ?? null, wrote: Boolean(db) });
} catch {
  console.error("La carga de filas SECOP I no terminó. Verifica la conexión, el esquema y el límite (1–5000).");
  process.exitCode = 1;
}
