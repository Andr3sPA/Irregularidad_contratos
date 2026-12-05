import { asc, count, max, min, sql } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts } from "../db/schema";
import { cachePublicAggregate } from "../lib/public-aggregate-cache";

export const readCoverage = cachePublicAggregate("territorial-coverage-v2", async () => {
  const db = connectDatabase();
  const signedDay = sql`${contracts.signedAt}::date`;
  const daily = db.select({
    department: contracts.department,
    total: count().as("daily_total"),
    first: min(contracts.signedAt).as("first_signature"),
    last: max(contracts.signedAt).as("last_signature"),
  }).from(contracts).groupBy(contracts.department, signedDay).as("daily_coverage");

  return db.select({
    department: daily.department,
    total: sql<number>`sum(${daily.total})`.mapWith(Number),
    first: sql<string | null>`min(${daily.first})::text`,
    last: sql<string | null>`max(${daily.last})::text`,
    observedDays: count(),
    calendarDays: sql<number>`max(${daily.last})::date - min(${daily.first})::date + 1`,
  }).from(daily).groupBy(daily.department).orderBy(asc(daily.department));
});

export type TerritorialCoverage = Awaited<ReturnType<typeof readCoverage>>;
