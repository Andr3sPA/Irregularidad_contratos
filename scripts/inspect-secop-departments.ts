import { parseArgs } from "node:util";
import { z } from "zod";
import { contractSource, querySecop } from "../src/services/sources/secop.ts";
import { pilotLimit, pilotScopeName, resolvePilotScope, resolvePilotScopeWindow } from "../src/services/sources/secop-scope.ts";

const monthSchema = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);
const rowSchema = z.object({
  departamento: z.string().optional(),
  registros: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative()),
});
const idRowSchema = z.object({
  id_contrato: z.string().regex(/^[A-Za-z0-9_.-]{1,100}$/),
});
const dailyRowSchema = z.object({
  dia: z.union([z.iso.date(), z.iso.datetime({ local: true })]).transform((value) => value.slice(0, 10)),
  registros: rowSchema.shape.registros,
});

const windowSchema = z.object({ from: z.iso.date(), until: z.iso.date() })
  .refine(({ from, until }) => from < until);

function planWindows(rows: z.infer<typeof dailyRowSchema>[]) {
  const windows: { desde: string; hastaExcluido: string; registros: number; superaTopePiloto: boolean }[] = [];
  for (const { dia, registros } of rows) {
    const nextDay = new Date(dia + "T00:00:00Z");
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const hastaExcluido = nextDay.toISOString().slice(0, 10);
    const previous = windows.at(-1);
    if (previous && !previous.superaTopePiloto && previous.registros + registros <= pilotLimit) {
      previous.registros += registros;
      previous.hastaExcluido = hastaExcluido;
    } else {
      windows.push({ desde: dia, hastaExcluido, registros, superaTopePiloto: registros > pilotLimit });
    }
  }
  return windows;
}

try {
  const { values } = parseArgs({
    options: {
      month: { type: "string" },
      scope: { type: "string" },
      candidates: { type: "boolean" },
      json: { type: "boolean" },
      from: { type: "string" },
      until: { type: "string" },
      department: { type: "string" },
      "check-ids": { type: "boolean" },
      "by-day": { type: "boolean" },
      "plan-windows": { type: "boolean" },
    },
  });
  const explicitWindow = values.from !== undefined || values.until !== undefined;
  const candidates = values.candidates
    ? pilotScopeName.options.map((name) => ({ name, ...resolvePilotScope(name) })).filter((scope) => "previewOnly" in scope)
    : undefined;
  if (values.json && !candidates) {
    throw new Error("--json requiere --candidates.");
  }
  if (candidates && [values.scope, values.month, values.department, values["by-day"], values["plan-windows"],
    values["check-ids"], values.from, values.until].some((value) => value !== undefined)) {
    throw new Error("Usa --candidates por separado para comparar la ventana común registrada.");
  }
  const scopeName = pilotScopeName.optional().safeParse(values.scope);
  if (!scopeName.success) throw new Error("Valores válidos para --scope: " + pilotScopeName.options.join(", ") + ".");
  const scope = scopeName.data === undefined ? undefined : resolvePilotScope(scopeName.data);
  if (scope && (values.month !== undefined || values.department !== undefined)) {
    throw new Error("Usa --scope sin --month ni --department.");
  }
  const department = scope?.department ?? z.string().trim().min(1).max(120).optional().parse(values.department);
  const dailyMode = values["by-day"] || values["plan-windows"];
  if (dailyMode && (!department || values["check-ids"])) {
    throw new Error("--by-day y --plan-windows requieren --scope o --department y se usan por separado de --check-ids.");
  }
  if (values["check-ids"] && !scope && (!explicitWindow || !department)) {
    throw new Error("--check-ids requiere --department y la ventana explícita --from y --until.");
  }
  let window;
  if (candidates) {
    const [first] = candidates;
    if (!first || candidates.some(({ from, until }) => from !== first.from || until !== first.until)) {
      throw new Error("Los candidatos deben compartir la misma ventana de firma.");
    }
    window = first;
  } else if (scope) {
    window = resolvePilotScopeWindow(scope, values);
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
  const candidateLabels = candidates?.map(({ department }) => "'" + department.replaceAll("'", "''") + "'");
  const departmentFilter = candidateLabels
    ? ` AND departamento IN (${candidateLabels.join(",")})`
    : department ? ` AND departamento = '${department.replaceAll("'", "''")}'` : "";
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
  } else if (dailyMode) {
    const day = "date_trunc_ymd(fecha_de_firma)";
    const rows = z.array(dailyRowSchema).max(limit - 1).parse(await querySecop(contractSource, {
      $select: `${day} as dia,count(*) as registros`,
      $where: where,
      $group: day,
      $order: "dia",
      $limit: String(limit),
    }));
    if (rows.some(({ dia }, index) => dia < window.from || dia >= window.until || (index > 0 && dia <= rows[index - 1].dia))) {
      throw new Error("La respuesta contiene días repetidos, desordenados o fuera de la ventana.");
    }
    console.log(`SECOP II · registros por día en ${department} · desde ${window.from} hasta ${window.until} (excluido)`);
    console.log(`Tope del piloto: ${pilotLimit} filas. Recuento de origen antes de verificar IDs únicos.`);
    if (values["plan-windows"]) {
      console.log("Ventanas propuestas con fin excluido. Verifica los IDs antes de cargar.");
      console.table(planWindows(rows));
    } else {
      console.table(rows.map((row) => ({ ...row, superaTopePiloto: row.registros > pilotLimit })));
    }
  } else {
    const rows = z.array(rowSchema).max(limit - 1).parse(await querySecop(contractSource, {
      $select: "departamento,count(*) as registros",
      $where: where,
      $group: "departamento",
      $order: "registros desc,departamento",
      $limit: String(limit),
    }));
    if (candidates) {
      const counts = new Map(rows.map(({ departamento, registros }) => [departamento, registros]));
      if (counts.size !== rows.length || rows.some(({ departamento }) =>
        !candidates.some(({ department }) => department === departamento))) {
        throw new Error("La respuesta contiene departamentos inesperados o repetidos.");
      }
      const comparison = candidates.map(({ name, department }) => ({
        alcance: name,
        departamento: department,
        registros: counts.get(department) ?? null,
      }));
      if (values.json) {
        console.log(JSON.stringify({
          dataset: contractSource,
          consultadoEn: new Date().toISOString(),
          desde: window.from,
          hastaExcluido: window.until,
          candidatos: comparison,
        }, null, 2));
      } else {
        console.log(`SECOP II · filas de origen de los candidatos · ${window.from} a ${window.until} (fin excluido)`);
        console.table(comparison.map((row) => ({ ...row, registros: row.registros ?? "sin coincidencias" })));
      }
    } else {
      console.log(`SECOP II · firmas desde ${window.from} hasta ${window.until} (excluido) · registros por sede de la entidad${department ? ` · departamento ${department}` : ""}`);
      console.table(rows.map(({ departamento, registros }) => ({ departamento: departamento ?? "(sin dato)", registros })));
    }
  }
} catch (error) {
  const message = error instanceof z.ZodError
    ? "Respuesta territorial inesperada o truncada."
    : error instanceof Error ? error.message : "Error desconocido.";
  console.error(message);
  process.exitCode = 1;
}
