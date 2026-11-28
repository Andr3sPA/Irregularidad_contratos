import { asc, count, max, min } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts } from "../db/schema";
import { cachePublicAggregate } from "../lib/public-aggregate-cache";

export const readCoverage = cachePublicAggregate("territorial-coverage-v1", async () => (
  connectDatabase().select({
    department: contracts.department,
    total: count(),
    first: min(contracts.signedAt),
    last: max(contracts.signedAt),
  }).from(contracts).groupBy(contracts.department).orderBy(asc(contracts.department))
));

export type TerritorialCoverage = Awaited<ReturnType<typeof readCoverage>>;
