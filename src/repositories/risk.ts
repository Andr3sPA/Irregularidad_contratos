import { cachePublicAggregate } from "../lib/public-aggregate-cache";
import { asc, count, desc, eq, gte, sql, sum } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts, secopModifications as modifications } from "../db/schema";
import { evaluateCompleteness, evaluateModifications, riskRules } from "../services/risk-engine/rules";

import { incompleteContract } from "../services/risk-engine/contract-predicates";

async function queryRiskExplorer() {
  const db = connectDatabase();
  const general = eq(modifications.kind, riskRules.modifications.kind);
  const eventCount = count(modifications.id);
  const modificationsByContract = db.select({
    contractId: modifications.contractId,
    events: eventCount.as("events"),
  }).from(modifications).groupBy(modifications.contractId).as("modifications_by_contract");
  const [territorialEvidence, incompleteCount, incompleteRows, repeatCount, repeatRows] = await db.batch([
    db.select({
      department: contracts.department,
      contracts: count(),
      contractsWithModifications: count(modificationsByContract.contractId),
      modificationEvents: sql<number>`coalesce(${sum(modificationsByContract.events)}, 0)`.mapWith(Number),
    }).from(contracts).leftJoin(modificationsByContract, eq(contracts.id, modificationsByContract.contractId))
      .groupBy(contracts.department).orderBy(asc(contracts.department)),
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
    contracts: territorialEvidence.reduce((sum, row) => sum + row.contracts, 0),
    modificationEvents: territorialEvidence.reduce((sum, row) => sum + row.modificationEvents, 0),
    contractsWithModifications: territorialEvidence.reduce((sum, row) => sum + row.contractsWithModifications, 0),
    territorialEvidence,
    incompleteTotal: incompleteCount[0].total, repeatedTotal: repeatCount[0].total,
    incomplete: incompleteRows.map((record) => ({ ...record, signal: evaluateCompleteness(record) })).filter((record) => record.signal.triggered),
    repeated: repeatRows.map((record) => ({ ...record, signal: evaluateModifications(record.eventIds) })).filter((record) => record.signal.triggered),
  };
}

export const readRiskExplorer = cachePublicAggregate("risk-explorer-v2", queryRiskExplorer);
