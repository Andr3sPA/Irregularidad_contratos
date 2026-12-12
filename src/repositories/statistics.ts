import { cachePublicAggregate } from "../lib/public-aggregate-cache";
import { asc, count, desc, max, sql } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts, secopModifications } from "../db/schema";

export type WeeklyTerritory = {
  department: string;
  weekStart: string;
  weekEnd: string;
  total: number;
  observedDays: number;
};

async function queryStatistics() {
  const db = connectDatabase();
  const total = count();
  const [signatureTotals, modalities, entities, modifications, weekly, municipalities] = await db.batch([
    db.execute<{ label: string | null; total: number; reportedAmount: string | null; amountsPresent: number }>(sql`
      select to_char(signed_at::date, 'YYYY-MM-DD') as label,
        count(*)::int as total, sum(published_value)::text as "reportedAmount",
        count(published_value)::int as "amountsPresent"
      from ${contracts}
      group by grouping sets ((signed_at::date), ())
      order by signed_at::date nulls first
    `),
    db.select({ label: contracts.modality, total }).from(contracts)
      .groupBy(contracts.modality).orderBy(desc(total), asc(contracts.modality)),
    db.select({ label: max(contracts.entityName), code: contracts.entityCode, total }).from(contracts)
      .groupBy(contracts.entityCode).orderBy(desc(total), asc(contracts.entityCode)).limit(10),
    db.select({ label: secopModifications.kind, total }).from(secopModifications)
      .groupBy(secopModifications.kind).orderBy(desc(total), asc(secopModifications.kind)),
    db.execute<WeeklyTerritory>(sql`
      with daily_by_department as (
        select department, signed_at::date as signed_day, count(*) as total
        from ${contracts}
        where signed_at >= (
          select date_trunc('week', max(signed_at)) - interval '7 weeks' from ${contracts}
        )
        group by department, signed_day
      ), weekly as (
        select department, date_trunc('week', signed_day::timestamp)::date as week_start,
          sum(total)::int as total, count(*)::int as observed_days
        from daily_by_department
        group by department, week_start
      )
      select department, week_start::text as "weekStart", (week_start + 6)::text as "weekEnd",
        total, observed_days as "observedDays"
      from weekly order by week_start desc, department
    `),
    db.select({ municipality: contracts.municipality, department: contracts.department, total }).from(contracts)
      .where(sql`lower(btrim(${contracts.municipality})) not in ('', 'no definido')`)
      .groupBy(contracts.department, contracts.municipality)
      .orderBy(desc(total), asc(contracts.department), asc(contracts.municipality)).limit(10),
  ]);
  const [overall, ...days] = signatureTotals.rows;
  const { total: contractsTotal, reportedAmount, amountsPresent } = overall;
  const summary = { total: contractsTotal, reportedAmount, amountsPresent };
  const daily = days.flatMap(({ label, total }) => label === null ? [] : [{ label, total }]);
  const monthlyTotals = new Map<string, number>();
  for (const { label, total } of daily) {
    const month = label.slice(0, 7);
    monthlyTotals.set(month, (monthlyTotals.get(month) ?? 0) + total);
  }
  const monthly = Array.from(monthlyTotals, ([label, total]) => ({ label, total }));
  return { summary, modalities, entities, daily, monthly, modifications, weekly: weekly.rows, municipalities };
}

export const readStatistics = cachePublicAggregate("statistics-v5", queryStatistics);
