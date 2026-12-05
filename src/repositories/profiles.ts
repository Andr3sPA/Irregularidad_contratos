import { and, asc, count, eq, gt, ilike, isNotNull, max, or, sql } from "drizzle-orm";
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

type Profile = {
  summary: { total: number; departments: string[]; first: string | null; last: string | null; name: string | null };
  records: { id: string; reference: string | null; signedAt: string; entity: string | null }[];
  modalities: { label: string | null; total: number }[];
  peers: { code: string; label: string | null; total: number }[];
};

async function queryProfile(kind: DirectoryKind, id: string) {
  const db = connectDatabase();
  const entities = kind === "entidades";
  const filter = eq(entities ? contracts.entityCode : contracts.supplierCode, id);
  const peerCode = entities ? contracts.supplierCode : contracts.entityCode;
  const { rows: [profile] } = await db.execute<Profile>(sql`
    with profile_contracts as materialized (
      select id, reference, signed_at, entity_name, department, modality, ${peerCode} as peer_code
      from ${contracts}
      where ${filter}
    ), summary as (
      select count(*)::int as total,
        coalesce(json_agg(distinct department order by department), '[]'::json) as departments,
        min(signed_at)::text as first, max(signed_at)::text as last,
        case when ${entities} then max(entity_name) end as name
      from profile_contracts
    ), recent as (
      select id, reference, signed_at::text as "signedAt", entity_name as entity
      from profile_contracts order by signed_at desc, id desc limit 20
    ), modalities as (
      select modality as label, count(*)::int as total from profile_contracts group by modality
    ), peers as (
      select peer_code as code, case when not ${entities} then max(entity_name) end as label, count(*)::int as total
      from profile_contracts where peer_code is not null and peer_code <> ''
      group by peer_code order by total desc, code limit 5
    )
    select (select row_to_json(s) from summary s) as summary,
      coalesce((select json_agg(r order by r."signedAt"::timestamp desc, r.id desc) from recent r), '[]'::json) as records,
      coalesce((select json_agg(m order by m.total desc, m.label) from modalities m), '[]'::json) as modalities,
      coalesce((select json_agg(p order by p.total desc, p.code) from peers p), '[]'::json) as peers
  `);
  return profile;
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
      .orderBy(sql`${secopModifications.registeredAt} desc nulls last`, secopModifications.id).limit(10),
    db.select({
      id: secopExecution.id, kind: secopExecution.kind, date: secopExecution.createdAt,
      expected: secopExecution.expectedProgress, reported: secopExecution.reportedProgress,
    }).from(secopExecution).where(eq(secopExecution.contractId, id))
      .orderBy(sql`${secopExecution.createdAt} desc nulls last`, secopExecution.id).limit(10),
  ]);
  return { contract: contractsFound[0], modifications, execution };
}

const readDirectoryFirstPage = cachePublicAggregate(
  "directory-first-page-v1",
  (kind: DirectoryKind) => queryDirectory(kind, "", ""),
);

export function readDirectory(kind: DirectoryKind, query: string, cursor: string) {
  return query || cursor ? queryDirectory(kind, query, cursor) : readDirectoryFirstPage(kind);
}

export const readProfile = cachePublicAggregate<Awaited<ReturnType<typeof queryProfile>>, [DirectoryKind, string]>(
  "profile-v1",
  queryProfile,
);
export const readContract = cachePublicAggregate<Awaited<ReturnType<typeof queryContract>>, [string]>(
  "contract-v2",
  queryContract,
);
