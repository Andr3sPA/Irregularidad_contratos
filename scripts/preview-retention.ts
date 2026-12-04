import { parseArgs } from "node:util";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { connectDatabase } from "../src/db/client.ts";
import { incompleteContract } from "../src/services/risk-engine/contract-predicates.ts";
import { riskRules } from "../src/services/risk-engine/rules.ts";

try {
  const { values } = parseArgs({ options: { before: { type: "string" }, department: { type: "string" }, json: { type: "boolean" } } });
  const cutoff = z.iso.date().parse(values.before);
  const department = z.string().trim().min(1).max(120).optional().parse(values.department);
  const candidateScope = department ? sql`and department = ${department}` : sql.empty();
  const coverageScope = department ? sql`where c.department = ${department}` : sql.empty();
  const result = await connectDatabase().execute<{
    territorios: Record<string, string | null>[];
    procesos_sin_referencias_restantes: string;
  }>(sql`
    with candidates as (
      select id, department, process_id, ${incompleteContract} as incomplete
      from secop_ii_contracts
      where signed_at < ${cutoff}::date ${candidateScope}
    ), modifications as (
      select m.contract_id, count(*) as events,
        count(*) filter (where m.kind = ${riskRules.modifications.kind}) as general_events
      from secop_ii_modifications m join candidates c on c.id = m.contract_id
      group by m.contract_id
    ), executions as (
      select e.contract_id, count(*) as events
      from secop_ii_execution_rows e join candidates c on c.id = e.contract_id
      group by e.contract_id
    ), classified as (
      select c.*, coalesce(m.events, 0) as modifications, coalesce(e.events, 0) as execution,
        coalesce(m.general_events >= ${riskRules.modifications.threshold}, false) as repeated
      from candidates c
      left join modifications m on m.contract_id = c.id
      left join executions e on e.contract_id = c.id
    ), eligible as (
      select * from classified where not (incomplete or repeated)
    ), impact as (
      select department, count(*) as candidatos,
        count(*) filter (where incomplete or repeated) as protegidos,
        count(*) filter (where not (incomplete or repeated)) as elegibles,
        sum(modifications) filter (where not (incomplete or repeated)) as modificaciones,
        sum(execution) filter (where not (incomplete or repeated)) as filas_ejecucion,
        count(*) filter (where incomplete) as senales_completitud,
        count(*) filter (where repeated) as senales_modificaciones
      from classified
      group by department
    ), territory as (
      select c.department, count(*) as total,
        count(*) filter (where e.id is null) as remaining,
        min(c.signed_at::date) filter (where e.id is null) as first_remaining,
        max(c.signed_at::date) filter (where e.id is null) as last_remaining
      from secop_ii_contracts c left join eligible e on e.id = c.id
      ${coverageScope}
      group by c.department
    )
    select coalesce((
      select json_agg(row_to_json(summary) order by summary.departamento)
      from (
        select t.department as departamento, t.total::text as total,
          coalesce(i.candidatos, 0)::text as candidatos,
          coalesce(i.protegidos, 0)::text as protegidos,
          coalesce(i.elegibles, 0)::text as elegibles,
          t.remaining::text as restantes,
          to_char(t.first_remaining, 'YYYY-MM-DD') as primera_firma_restante,
          to_char(t.last_remaining, 'YYYY-MM-DD') as ultima_firma_restante,
          coalesce(i.modificaciones, 0)::text as modificaciones,
          coalesce(i.filas_ejecucion, 0)::text as filas_ejecucion,
          coalesce(i.senales_completitud, 0)::text as senales_completitud,
          coalesce(i.senales_modificaciones, 0)::text as senales_modificaciones
        from territory t left join impact i on i.department = t.department
      ) summary
    ), '[]'::json) as territorios,
    (
      select count(distinct c.process_id)::text
      from eligible c
      where c.process_id is not null and not exists (
        select 1 from secop_ii_contracts kept
        left join eligible removed on removed.id = kept.id
        where kept.process_id = c.process_id and removed.id is null
      )
    ) as procesos_sin_referencias_restantes
  `);
  const [report] = result.rows;
  if (values.json) {
    console.log(JSON.stringify({ corte: cutoff, departamento: department ?? null, ...report }));
  } else {
    console.log(`Simulación SECOP II · firmas anteriores a ${cutoff} · solo lectura`);
    if (department) console.log(`Departamento de registro: ${department}`);
    console.log("Protección simulada: contratos con al menos una señal vigente del portal.");
    console.table(report.territorios);
    console.log(`Procesos que perderían todas sus referencias: ${report.procesos_sin_referencias_restantes}.`);
  }
} catch (error) {
  if (error instanceof z.ZodError || (error instanceof TypeError && "code" in error && typeof error.code === "string" && error.code.startsWith("ERR_PARSE_ARGS"))) {
    console.error("Indica --before=AAAA-MM-DD y, opcionalmente, --department con el nombre exacto y --json para exportar.");
  } else {
    console.error("No se pudo simular el corte. Revisa la conexión y permisos de lectura de SECOP II.");
  }
  process.exitCode = 1;
}
