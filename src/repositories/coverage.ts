import { asc, count, max, min, sql } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts } from "../db/schema";
import { cachePublicAggregate } from "../lib/public-aggregate-cache";

export const readCoverage = cachePublicAggregate("territorial-coverage-v2", async () => (
  connectDatabase().select({
    department: contracts.department,
    total: count(),
    first: min(contracts.signedAt),
    last: max(contracts.signedAt),
    observedDays: sql<number>`count(distinct ${contracts.signedAt}::date)::int`,
    calendarDays: sql<number>`max(${contracts.signedAt}::date) - min(${contracts.signedAt}::date) + 1`,
  }).from(contracts).groupBy(contracts.department).orderBy(asc(contracts.department))
));

export type TerritorialCoverage = Awaited<ReturnType<typeof readCoverage>>;
