import { cachePublicAggregate } from "../lib/public-aggregate-cache";
import { asc, count, desc, eq, gte, sql } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts, secopModifications as modifications } from "../db/schema";
import { evaluateCompleteness, evaluateModifications, riskRules } from "../services/risk-engine/rules";

import { incompleteContract } from "../services/risk-engine/contract-predicates";

async function queryRiskExplorer() {
  const db = connectDatabase();
  const general = eq(modifications.kind, riskRules.modifications.kind);
  const eventCount = count(modifications.id);
  const [pilot, loadedModifications, incompleteCount, incompleteRows, repeatCount, repeatRows] = await db.batch([
    db.select({ total: count() }).from(contracts),
    db.select({ total: count(), contracts: sql<number>`count(distinct ${modifications.contractId})::int` }).from(modifications),
    db.select({ total: count() }).from(contracts).where(incompleteContract),
    db.select({
      id: contracts.id, reference: contracts.reference, subject: contracts.subject, modality: contracts.modality,
      status: contracts.status, publishedValue: contracts.publishedValue,
    }).from(contracts).where(incompleteContract).orderBy(asc(contracts.id)).limit(20),
    db.select({ total: count() }).from(db.select({ id: modifications.contractId }).from(modifications)
      .where(general).groupBy(modifications.contractId).having(gte(eventCount, riskRules.modifications.threshold)).as("repeat_groups")),
    db.select({
      id: contracts.id, reference: contracts.reference,
      eventIds: sql<string[]>`json_agg(${modifications.id} order by ${modifications.id})`,
    }).from(modifications).innerJoin(contracts, eq(contracts.id, modifications.contractId)).where(general)
      .groupBy(contracts.id, contracts.reference).having(gte(eventCount, riskRules.modifications.threshold))
      .orderBy(desc(eventCount), asc(contracts.id)).limit(20),
  ]);
  return {
    contracts: pilot[0].total, modificationEvents: loadedModifications[0].total, contractsWithModifications: loadedModifications[0].contracts,
    incompleteTotal: incompleteCount[0].total, repeatedTotal: repeatCount[0].total,
    incomplete: incompleteRows.map((record) => ({ ...record, signal: evaluateCompleteness(record) })).filter((record) => record.signal.triggered),
    repeated: repeatRows.map((record) => ({ ...record, signal: evaluateModifications(record.eventIds) })).filter((record) => record.signal.triggered),
  };
}

export const readRiskExplorer = cachePublicAggregate("risk-explorer-v1", queryRiskExplorer);
