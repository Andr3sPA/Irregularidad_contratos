import { parseArgs } from "node:util";
import { z } from "zod";
import { contractSource, querySecop } from "../src/services/sources/secop.ts";
import { pilotScopeName, resolvePilotScope } from "../src/services/sources/secop-scope.ts";

const monthSchema = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);
const rowSchema = z.object({
  departamento: z.string().optional(),
  registros: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative()),
});
const idRowSchema = z.object({
  id_contrato: z.string().regex(/^[A-Za-z0-9_.-]{1,100}$/),
});

const windowSchema = z.object({ from: z.iso.date(), until: z.iso.date() })
  .refine(({ from, until }) => from < until);

try {
  const { values } = parseArgs({
    options: {
      month: { type: "string" },
      scope: { type: "string" },
      from: { type: "string" },
      until: { type: "string" },
      department: { type: "string" },
      "check-ids": { type: "boolean" },
    },
  });
  const explicitWindow = values.from !== undefined || values.until !== undefined;
  const scopeName = pilotScopeName.optional().safeParse(values.scope);
  if (!scopeName.success) throw new Error("Valores válidos para --scope: " + pilotScopeName.options.join(", ") + ".");
  const scope = scopeName.data === undefined ? undefined : resolvePilotScope(scopeName.data);
  if (scope && (explicitWindow || values.month !== undefined || values.department !== undefined)) {
    throw new Error("Usa --scope sin --month, --from, --until ni --department.");
  }
  const department = scope?.department ?? z.string().trim().min(1).max(120).optional().parse(values.department);
  if (values["check-ids"] && !scope && (!explicitWindow || !department)) {
    throw new Error("--check-ids requiere --department y la ventana explícita --from y --until.");
  }
  let window;
  if (scope) {
    window = scope;
  } else if (explicitWindow) {
    if (values.month !== undefined) throw new Error("Usa --month o el par --from y --until.");
    const parsed = windowSchema.safeParse(values);
    if (!parsed.success) throw new Error("Indica --from y --until en formato AAAA-MM-DD, con --until posterior a --from.");
    window = parsed.data;
  } else {
    const month = monthSchema.safeParse(values.month ?? "2026-01");
    if (!month.success) throw new Error("Indica --month en formato AAAA-MM.");
    const from = month.data + "-01";
    const end = new Date(from + "T00:00:00Z");
    end.setUTCMonth(end.getUTCMonth() + 1);
    window = { from, until: end.toISOString().slice(0, 10) };
  }
  const limit = 100;
  const departmentFilter = department ? ` AND departamento = '${department.replaceAll("'", "''")}'` : "";
  const where = `fecha_de_firma >= '${window.from}T00:00:00' AND fecha_de_firma < '${window.until}T00:00:00'${departmentFilter}`;
  if (values["check-ids"]) {
    const maxRows = 50_000;
    const response = await querySecop(contractSource, {
      $select: "id_contrato",
      $where: where,
      $order: "id_contrato",
      $limit: String(maxRows),
    });
    if (!Array.isArray(response)) throw new Error("Respuesta de IDs de contrato inesperada.");
    if (response.length >= maxRows) {
      throw new Error("La consulta alcanzó el límite de 50.000 filas; reduce la ventana antes de interpretar el resultado.");
    }
    const rows = z.array(idRowSchema).parse(response);
    const counts = new Map<string, number>();
    for (const { id_contrato } of rows) counts.set(id_contrato, (counts.get(id_contrato) ?? 0) + 1);
    const uniqueIds = counts.size;
    console.log(`SECOP II · IDs por contrato desde ${window.from} hasta ${window.until} (excluido) · departamento ${department}`);
    console.table([{
      filasOrigen: rows.length,
      idsUnicos: uniqueIds,
      idsRepetidos: [...counts.values()].filter((count) => count > 1).length,
      filasDuplicadas: rows.length - uniqueIds,
    }]);
  } else {
    const rows = z.array(rowSchema).max(limit - 1).parse(await querySecop(contractSource, {
      $select: "departamento,count(*) as registros",
      $where: where,
      $group: "departamento",
      $order: "registros desc,departamento",
      $limit: String(limit),
    }));
    console.log(`SECOP II · firmas desde ${window.from} hasta ${window.until} (excluido) · registros por sede de la entidad${department ? ` · departamento ${department}` : ""}`);
    console.table(rows.map(({ departamento, registros }) => ({ departamento: departamento ?? "(sin dato)", registros })));
  }
} catch (error) {
  const message = error instanceof z.ZodError
    ? "Respuesta territorial inesperada o truncada."
    : error instanceof Error ? error.message : "Error desconocido.";
  console.error(message);
  process.exitCode = 1;
}
