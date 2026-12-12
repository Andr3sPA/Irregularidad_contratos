import { z } from "zod";
import type { secopExecution, secopModifications } from "../../db/schema/index.ts";
import { querySecop } from "./secop.ts";

export const evidenceId = z.string().regex(/^[A-Za-z0-9_.~-]{1,100}$/);
const timestamp = z.iso.datetime({ local: true }).refine((value) => !value.endsWith("Z"));
const modification = z.object({
  identificador: evidenceId,
  id_contrato: evidenceId,
  tipo: z.string().nullish(),
  fecharegistro: timestamp.nullish(),
});
const decimal = z.string().regex(/^-?\d+(\.\d+)?$/).nullish();
const execution = z.object({
  fila: evidenceId,
  identificadorcontrato: evidenceId,
  tipoejecucion: z.string().nullish(),
  fechacreacion: timestamp.nullish(),
  fechadeentregaesperada: timestamp.nullish(),
  fechadeentregareal: timestamp.nullish(),
  porcentajedeavanceesperado: decimal,
  porcentaje_de_avance_real: decimal,
});

function validatePage<T>(source: string, schema: z.ZodType<T>, payload: unknown) {
  const page = z.array(schema).safeParse(payload);
  if (!page.success) {
    const fields = new Set(page.error.issues.map((issue) => String(issue.path.at(-1))));
    console.error(source + " · campos no válidos: " + [...fields].join(", "));
    throw new Error("Respuesta no válida.");
  }
  if (page.data.length >= 2000) throw new Error("Respuesta potencialmente truncada.");
  return page.data;
}

export async function readSecopEvidence(contractIds: string[]) {
  const modifications = new Map<string, typeof secopModifications.$inferInsert>();
  const executions = new Map<string, typeof secopExecution.$inferInsert>();

  for (let start = 0; start < contractIds.length; start += 10) {
    const batch = contractIds.slice(start, start + 10).map((id) => evidenceId.parse(id));
    const keys = new Set(batch);
    const filter = " in (" + batch.map((key) => "'" + key + "'").join(",") + ")";
    const [modificationPayload, executionPayload] = await Promise.all([
      querySecop("cb9c-h8sn", {
        $where: "id_contrato" + filter, $select: "identificador,id_contrato,tipo,fecharegistro", $limit: "2000",
      }),
      querySecop("mfmm-jqmq", {
        $where: "identificadorcontrato" + filter, $select: ":id as fila,identificadorcontrato,tipoejecucion,fechacreacion,fechadeentregaesperada,fechadeentregareal,porcentajedeavanceesperado,porcentaje_de_avance_real", $limit: "2000",
      }),
    ]);
    const modificationRows = validatePage("cb9c-h8sn", modification, modificationPayload);
    for (const row of modificationRows) {
      if (!keys.has(row.id_contrato) || modifications.has(row.identificador)) throw new Error("Clave de modificación no inequívoca.");
      modifications.set(row.identificador, { id: row.identificador, contractId: row.id_contrato, kind: row.tipo, registeredAt: row.fecharegistro });
    }
    const executionRows = validatePage("mfmm-jqmq", execution, executionPayload);
    for (const row of executionRows) {
      if (!keys.has(row.identificadorcontrato) || executions.has(row.fila)) throw new Error("Clave de ejecución no inequívoca.");
      executions.set(row.fila, {
        id: row.fila, contractId: row.identificadorcontrato, kind: row.tipoejecucion, createdAt: row.fechacreacion,
        expectedAt: row.fechadeentregaesperada, deliveredAt: row.fechadeentregareal,
        expectedProgress: row.porcentajedeavanceesperado, reportedProgress: row.porcentaje_de_avance_real,
      });
    }
  }

  if (modifications.size > 5000 || executions.size > 5000) throw new Error("Reduce el límite de contratos para acotar la escritura.");

  return { modifications, executions };
}
