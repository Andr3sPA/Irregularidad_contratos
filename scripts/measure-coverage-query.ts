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
const planSchema = z.tuple([z.object({
  "Execution Time": z.number().nonnegative(),
  "Plan": z.object({
    "Shared Hit Blocks": z.number().int().nonnegative(),
    "Shared Read Blocks": z.number().int().nonnegative(),
    "Temp Written Blocks": z.number().int().nonnegative(),
  }),
})]);

try {
  const { values } = parseArgs({ options: { statistics: { type: "boolean" } } });
  const db = connectDatabase();
  const explain = (query: typeof byDay) =>
    db.execute<{ "QUERY PLAN": unknown }>(sql`explain (analyze, buffers, timing off, format json) ${query}`);
  const previous = values.statistics ? [summary, daily] : [byDay];
  const current = values.statistics ? combined : direct;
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
  } else {
    const [firstDaily, firstDirect, secondDirect, secondDaily] = results;
    console.log(JSON.stringify({ porDia: [firstDaily, secondDaily], directa: [firstDirect, secondDirect] }));
  }
} catch {
  console.error("No se pudieron medir las consultas. Revisa las opciones, la conexión y el límite de tiempo.");
  process.exitCode = 1;
}
