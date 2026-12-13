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
const planSchema = z.tuple([z.object({
  "Execution Time": z.number().nonnegative(),
  "Plan": z.object({
    "Shared Hit Blocks": z.number().int().nonnegative(),
    "Shared Read Blocks": z.number().int().nonnegative(),
    "Temp Written Blocks": z.number().int().nonnegative(),
  }),
})]);

try {
  const db = connectDatabase();
  const explain = (query: typeof byDay) =>
    db.execute<{ "QUERY PLAN": unknown }>(sql`explain (analyze, buffers, timing off, format json) ${query}`);
  const [, , firstDaily, firstDirect, secondDirect, secondDaily] = await db.batch([
    db.execute(sql`set transaction read only`),
    db.execute(sql`set local statement_timeout = '5s'`),
    explain(byDay), explain(direct), explain(direct), explain(byDay),
  ]);
  const metrics = (result: typeof firstDaily) => {
    const [plan] = planSchema.parse(result.rows[0]?.["QUERY PLAN"]);
    return {
      ms: plan["Execution Time"],
      bloquesCache: plan.Plan["Shared Hit Blocks"],
      bloquesLeidos: plan.Plan["Shared Read Blocks"],
      bloquesTemporalesEscritos: plan.Plan["Temp Written Blocks"],
    };
  };
  console.log(JSON.stringify({
    porDia: [metrics(firstDaily), metrics(secondDaily)],
    directa: [metrics(firstDirect), metrics(secondDirect)],
  }));
} catch {
  console.error("No se pudo medir la cobertura territorial. Revisa la conexión y el límite de tiempo.");
  process.exitCode = 1;
}
