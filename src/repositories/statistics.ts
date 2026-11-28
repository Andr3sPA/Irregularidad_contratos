import { cachePublicAggregate } from "../lib/public-aggregate-cache";
import { asc, count, desc, max, min, sql, sum } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts, secopModifications } from "../db/schema";

async function queryStatistics() {
  const db = connectDatabase();
  const total = count();
  const day = sql<string>`to_char(${contracts.signedAt}, 'YYYY-MM-DD')`;
  const month = sql<string>`to_char(${contracts.signedAt}, 'YYYY-MM')`;
  const [summary, departments, modalities, entities, daily, monthly, modifications] = await db.batch([
    db.select({
      total, first: min(contracts.signedAt), last: max(contracts.signedAt),
      reportedAmount: sum(contracts.publishedValue), amountsPresent: count(contracts.publishedValue),
    }).from(contracts),
    db.select({ label: contracts.department, total }).from(contracts)
      .groupBy(contracts.department).orderBy(desc(total), asc(contracts.department)),
    db.select({ label: contracts.modality, total }).from(contracts)
      .groupBy(contracts.modality).orderBy(desc(total), asc(contracts.modality)),
    db.select({ label: max(contracts.entityName), code: contracts.entityCode, total }).from(contracts)
      .groupBy(contracts.entityCode).orderBy(desc(total), asc(contracts.entityCode)).limit(10),
    db.select({ label: day, total }).from(contracts).groupBy(day).orderBy(asc(day)),
    db.select({ label: month, total }).from(contracts).groupBy(month).orderBy(asc(month)),
    db.select({ label: secopModifications.kind, total }).from(secopModifications)
      .groupBy(secopModifications.kind).orderBy(desc(total), asc(secopModifications.kind)),
  ]);
  return { summary: summary[0], departments, modalities, entities, daily, monthly, modifications };
}

export const readStatistics = cachePublicAggregate("statistics-v1", queryStatistics);
