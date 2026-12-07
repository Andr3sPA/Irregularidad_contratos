import { parseArgs } from "node:util";
import { z } from "zod";
import { contractSource, querySecop } from "../src/services/sources/secop.ts";

const monthSchema = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);
const rowSchema = z.object({
  departamento: z.string().optional(),
  registros: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative()),
});

const windowSchema = z.object({ from: z.iso.date(), until: z.iso.date() })
  .refine(({ from, until }) => from < until);

try {
  const { values } = parseArgs({ options: { month: { type: "string" }, from: { type: "string" }, until: { type: "string" }, department: { type: "string" } } });
  const explicitWindow = values.from !== undefined || values.until !== undefined;
  const department = z.string().trim().min(1).max(120).optional().parse(values.department);
  let window;
  if (explicitWindow) {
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
  const rows = z.array(rowSchema).max(limit - 1).parse(await querySecop(contractSource, {
    $select: "departamento,count(*) as registros",
    $where: `fecha_de_firma >= '${window.from}T00:00:00' AND fecha_de_firma < '${window.until}T00:00:00'${departmentFilter}`,
    $group: "departamento",
    $order: "registros desc,departamento",
    $limit: String(limit),
  }));
  console.log(`SECOP II · firmas desde ${window.from} hasta ${window.until} (excluido) · registros por sede de la entidad${department ? ` · departamento ${department}` : ""}`);
  console.table(rows.map(({ departamento, registros }) => ({ departamento: departamento ?? "(sin dato)", registros })));
} catch (error) {
  const message = error instanceof z.ZodError
    ? "Respuesta territorial inesperada o truncada."
    : error instanceof Error ? error.message : "Error desconocido.";
  console.error(message);
  process.exitCode = 1;
}
