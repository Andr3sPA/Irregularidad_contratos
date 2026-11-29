import { and, asc, count, desc, eq, gt, ilike, isNotNull, max, min, ne, or, sql } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts, secopExecution, secopModifications } from "../db/schema";
import { cachePublicAggregate } from "../lib/public-aggregate-cache";

export type DirectoryKind = "entidades" | "proveedores";
export const directoryPageSize = 30;

async function queryDirectory(kind: DirectoryKind, query: string, cursor: string) {
  const db = connectDatabase();
  const entities = kind === "entidades";
  const code = entities ? contracts.entityCode : contracts.supplierCode;
  const name = max(contracts.entityName);
  const term = "%" + query.replace(/[\\%_]/g, "\\$&") + "%";
  return db.select({ code, ...(entities ? { name } : {}), total: count() }).from(contracts)
    .where(and(isNotNull(code), cursor ? gt(code, cursor) : undefined))
    .groupBy(code)
    .having(query ? or(ilike(code, term), entities ? ilike(name, term) : undefined) : undefined)
    .orderBy(asc(code)).limit(directoryPageSize + 1);
}

async function queryProfile(kind: DirectoryKind, id: string) {
  const db = connectDatabase();
  const entities = kind === "entidades";
  const filter = eq(entities ? contracts.entityCode : contracts.supplierCode, id);
  const peerCode = entities ? contracts.supplierCode : contracts.entityCode;
  const [summary, records, modalities, peers] = await db.batch([
    db.select({ total: count(), departments: sql<string[]>`coalesce(json_agg(distinct ${contracts.department} order by ${contracts.department}), '[]'::json)`, first: min(contracts.signedAt), last: max(contracts.signedAt), ...(entities ? { name: max(contracts.entityName) } : {}) })
      .from(contracts).where(filter),
    db.select({ id: contracts.id, reference: contracts.reference, signedAt: contracts.signedAt, entity: contracts.entityName })
      .from(contracts).where(filter).orderBy(desc(contracts.signedAt), desc(contracts.id)).limit(20),
    db.select({ label: contracts.modality, total: count() }).from(contracts).where(filter)
      .groupBy(contracts.modality).orderBy(desc(count()), asc(contracts.modality)),
    db.select({ code: peerCode, ...(entities ? {} : { label: max(contracts.entityName) }), total: count() })
      .from(contracts).where(and(filter, isNotNull(peerCode), ne(peerCode, "")))
      .groupBy(peerCode).orderBy(desc(count()), asc(peerCode)).limit(5),
  ]);
  return { summary: summary[0], records, modalities, peers };
}

async function queryContract(id: string) {
  const db = connectDatabase();
  const [contractsFound, modifications, execution] = await db.batch([
    db.select({
      id: contracts.id, reference: contracts.reference, entity: contracts.entityName,
      entityCode: contracts.entityCode, supplierCode: contracts.supplierCode,
      department: contracts.department, municipality: contracts.municipality, subject: contracts.subject,
      status: contracts.status, modality: contracts.modality, category: contracts.category, publishedValue: contracts.publishedValue,
      signedAt: contracts.signedAt, updatedAt: contracts.sourceUpdatedAt, sourceUrl: contracts.sourceUrl,
    }).from(contracts).where(eq(contracts.id, id)).limit(1),
    db.select({ id: secopModifications.id, kind: secopModifications.kind, date: secopModifications.registeredAt })
      .from(secopModifications).where(eq(secopModifications.contractId, id))
      .orderBy(desc(secopModifications.registeredAt), secopModifications.id).limit(10),
    db.select({
      id: secopExecution.id, kind: secopExecution.kind, date: secopExecution.createdAt,
      expected: secopExecution.expectedProgress, reported: secopExecution.reportedProgress,
    }).from(secopExecution).where(eq(secopExecution.contractId, id))
      .orderBy(desc(secopExecution.createdAt), secopExecution.id).limit(10),
  ]);
  return { contract: contractsFound[0], modifications, execution };
}

export const readDirectory = cachePublicAggregate<Awaited<ReturnType<typeof queryDirectory>>, [DirectoryKind, string, string]>(
  "directory-v1",
  queryDirectory,
);
export const readProfile = cachePublicAggregate<Awaited<ReturnType<typeof queryProfile>>, [DirectoryKind, string]>(
  "profile-v1",
  queryProfile,
);
export const readContract = cachePublicAggregate<Awaited<ReturnType<typeof queryContract>>, [string]>(
  "contract-v1",
  queryContract,
);
