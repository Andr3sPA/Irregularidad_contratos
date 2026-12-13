import { parseArgs } from "node:util";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { connectDatabase } from "../src/db/client.ts";

const byDay = sql`
  select department, sum(total), min(first)::text, max(last)::text, count(*),
    max(last)::date - min(first)::date + 1
  from (
    select department, signed_at::date, count(*) as total, min(signed_at) as first, max(signed_at) as last
    from secop_ii_contracts group by department, signed_at::date
  ) daily
  group by department order by department
`;
const direct = sql`
  select department, count(*), min(signed_at)::text, max(signed_at)::text,
    count(distinct signed_at::date), max(signed_at)::date - min(signed_at)::date + 1
  from secop_ii_contracts group by department order by department
`;
// Consultas del resumen de Estadísticas antes y después del PR #205.
const summary = sql`select count(*), sum(published_value), count(published_value) from secop_ii_contracts`;
const daily = sql`
  select to_char(signed_at::date, 'YYYY-MM-DD'), count(*)
  from secop_ii_contracts group by signed_at::date order by signed_at::date
`;
const combined = sql`
  select to_char(signed_at::date, 'YYYY-MM-DD'), count(*)::int,
    sum(published_value)::text, count(published_value)::int
  from secop_ii_contracts
  group by grouping sets ((signed_at::date), ())
  order by signed_at::date nulls first
`;
// Consultas de señales repetidas antes y después del PR #203.
const repeatedBefore = sql`
  select c.id, c.reference, json_agg(m.id order by m.id), count(*) over ()
  from secop_ii_modifications m join secop_ii_contracts c on c.id = m.contract_id
  where m.kind = 'Modificacion General'
  group by c.id, c.reference having count(m.id) >= 3
  order by count(m.id) desc, c.id limit 20
`;
const repeatedCurrent = sql`
  select c.id, c.reference, (
    select json_agg(m.id order by m.id) from secop_ii_modifications m
    where m.contract_id = top_repeated.contract_id and m.kind = 'Modificacion General'
  ), top_repeated.total
  from (
    select contract_id, count(id) as events, count(*) over () as total
    from secop_ii_modifications where kind = 'Modificacion General'
    group by contract_id having count(id) >= 3
    order by events desc, contract_id limit 20
  ) top_repeated join secop_ii_contracts c on c.id = top_repeated.contract_id
  order by top_repeated.events desc, top_repeated.contract_id
`;
const planSchema = z.tuple([z.object({
  "Execution Time": z.number().nonnegative(),
  "Plan": z.object({
    "Shared Hit Blocks": z.number().int().nonnegative(),
    "Shared Read Blocks": z.number().int().nonnegative(),
    "Temp Written Blocks": z.number().int().nonnegative(),
  }),
})]);

try {
  const { values } = parseArgs({ options: { statistics: { type: "boolean" }, risks: { type: "boolean" } } });
  if (values.statistics && values.risks) throw new Error("Selecciona una sola comparación.");
  const db = connectDatabase();
  const explain = (query: typeof byDay) =>
    db.execute<{ "QUERY PLAN": unknown }>(sql`explain (analyze, buffers, timing off, format json) ${query}`);
  const previous = values.statistics ? [summary, daily] : [values.risks ? repeatedBefore : byDay];
  const current = values.statistics ? combined : values.risks ? repeatedCurrent : direct;
  const [, , ...samples] = await db.batch([
    db.execute(sql`set transaction read only`),
    db.execute(sql`set local statement_timeout = '5s'`),
    ...previous.map(explain), explain(current), explain(current), ...previous.map(explain),
  ]);
  const metrics = (result: (typeof samples)[number]) => {
    const [plan] = planSchema.parse(result.rows[0]?.["QUERY PLAN"]);
    return {
      ms: plan["Execution Time"],
      bloquesCache: plan.Plan["Shared Hit Blocks"],
      bloquesLeidos: plan.Plan["Shared Read Blocks"],
      bloquesTemporalesEscritos: plan.Plan["Temp Written Blocks"],
    };
  };
  const results = samples.map(metrics);
  if (values.statistics) {
    const [firstSummary, firstDay, firstCombined, secondCombined, secondSummary, secondDay] = results;
    console.log(JSON.stringify({
      separadas: [
        { resumen: firstSummary, serieDiaria: firstDay },
        { resumen: secondSummary, serieDiaria: secondDay },
      ],
      combinada: [firstCombined, secondCombined],
    }));
  } else if (values.risks) {
    const [firstBefore, firstCurrent, secondCurrent, secondBefore] = results;
    console.log(JSON.stringify({ anterior: [firstBefore, secondBefore], acotada: [firstCurrent, secondCurrent] }));
  } else {
    const [firstDaily, firstDirect, secondDirect, secondDaily] = results;
    console.log(JSON.stringify({ porDia: [firstDaily, secondDaily], directa: [firstDirect, secondDirect] }));
  }
} catch {
  console.error("No se pudieron medir las consultas. Revisa las opciones, la conexión y el límite de tiempo.");
  process.exitCode = 1;
}
