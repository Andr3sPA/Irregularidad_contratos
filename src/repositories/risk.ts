import { asc, count, desc, eq, gte, or, sql } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts, secopModifications as modifications } from "../db/schema";
import { evaluateCompleteness, evaluateModifications, riskRules } from "../services/risk-engine/rules";

const missingSubject = sql`nullif(regexp_replace(${contracts.subject}, '^\\s+|\\s+$', '', 'g'), '') is null`;
const missingModality = sql`nullif(regexp_replace(${contracts.modality}, '^\\s+|\\s+$', '', 'g'), '') is null`;
const missingStatus = sql`nullif(regexp_replace(${contracts.status}, '^\\s+|\\s+$', '', 'g'), '') is null`;
const missingValue = sql`${contracts.publishedValue} is null`;

export async function readRiskExplorer() {
  const db = connectDatabase();
  const missing = or(missingSubject, missingModality, missingStatus, missingValue);
  const general = eq(modifications.kind, riskRules.modifications.kind);
  const eventCount = count(modifications.id);
  const [pilot, loadedModifications, incompleteCount, incompleteRows, repeatCount, repeatRows] = await db.batch([
    db.select({ total: count() }).from(contracts),
    db.select({ total: count(), contracts: sql<number>`count(distinct ${modifications.contractId})::int` }).from(modifications),
    db.select({ total: count() }).from(contracts).where(missing),
    db.select({
      id: contracts.id, reference: contracts.reference, subject: contracts.subject, modality: contracts.modality,
      status: contracts.status, publishedValue: contracts.publishedValue,
    }).from(contracts).where(missing).orderBy(asc(contracts.id)).limit(20),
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
