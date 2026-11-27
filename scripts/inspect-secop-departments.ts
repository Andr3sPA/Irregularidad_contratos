import { parseArgs } from "node:util";
import { z } from "zod";
import { contractSource, querySecop } from "../src/services/sources/secop.ts";

const monthSchema = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);
const rowSchema = z.object({
  departamento: z.string().optional(),
  registros: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative()),
});

try {
  const { values } = parseArgs({ options: { month: { type: "string", default: "2026-01" } } });
  const month = monthSchema.parse(values.month);
  const end = new Date(`${month}-01T00:00:00Z`);
  end.setUTCMonth(end.getUTCMonth() + 1);
  const nextMonth = end.toISOString().slice(0, 7);
  const limit = 100;
  const rows = z.array(rowSchema).max(limit - 1).parse(await querySecop(contractSource, {
    $select: "departamento,count(*) as registros",
    $where: `fecha_de_firma >= '${month}-01T00:00:00' AND fecha_de_firma < '${nextMonth}-01T00:00:00'`,
    $group: "departamento",
    $order: "registros desc,departamento",
    $limit: String(limit),
  }));
  console.log(`SECOP II · firmas en ${month} · registros de origen por sede de la entidad`);
  console.table(rows.map(({ departamento, registros }) => ({ departamento: departamento ?? "(sin dato)", registros })));
} catch (error) {
  const message = error instanceof z.ZodError
    ? "Mes inválido (formato AAAA-MM) o respuesta territorial inesperada o truncada."
    : error instanceof Error ? error.message : "Error desconocido.";
  console.error(message);
  process.exitCode = 1;
}
