import { cachePublicAggregate } from "../lib/public-aggregate-cache";
import { and, asc, desc, eq, gt, gte, ilike, lt, lte, max, min, count, or, sql } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts } from "../db/schema";
import { contractPageSize, type ContractSearch } from "../lib/contract-search";

function contains(value: string) {
  return "%" + value.replace(/[\\%_]/g, "\\$&") + "%";
}

function signedDate(value: string) {
  return sql`cast(${value} as timestamp)`;
}

export async function listContracts(filters: ContractSearch) {
  const db = connectDatabase();
  const recent = filters.orden === "recientes";
  const boundary = recent ? lt : gt;
  const sort = recent ? desc : asc;
  let after;
  if (filters.cursor) {
    const [signedAt, id] = filters.cursor.split("|");
    after = or(
      boundary(contracts.signedAt, signedAt),
      and(eq(contracts.signedAt, signedAt), boundary(contracts.id, id)),
    );
  }

  const q = contains(filters.q);
  const where = and(
    filters.q ? or(ilike(contracts.id, q), ilike(contracts.reference, q), ilike(contracts.entityName, q), ilike(contracts.subject, q)) : undefined,
    filters.codigoEntidad ? eq(contracts.entityCode, filters.codigoEntidad) : undefined,
    filters.entidad ? ilike(contracts.entityName, contains(filters.entidad)) : undefined,
    filters.proveedor ? eq(contracts.supplierCode, filters.proveedor) : undefined,
    filters.departamento ? ilike(contracts.department, contains(filters.departamento)) : undefined,
    filters.municipio ? ilike(contracts.municipality, contains(filters.municipio)) : undefined,
    filters.modalidad ? ilike(contracts.modality, contains(filters.modalidad)) : undefined,
    filters.estado ? ilike(contracts.status, contains(filters.estado)) : undefined,
    filters.categoria ? ilike(contracts.category, contains(filters.categoria)) : undefined,
    filters.desde ? gte(contracts.signedAt, signedDate(filters.desde)) : undefined,
    filters.hasta ? lt(contracts.signedAt, sql`${signedDate(filters.hasta)} + interval '1 day'`) : undefined,
    filters.minimo ? gte(contracts.publishedValue, filters.minimo) : undefined,
    filters.maximo ? lte(contracts.publishedValue, filters.maximo) : undefined,
    after,
  );

  const rows = await db
    .select({
      id: contracts.id, reference: contracts.reference, entity: contracts.entityName,
      department: contracts.department, municipality: contracts.municipality, subject: contracts.subject,
      status: contracts.status, modality: contracts.modality, publishedValue: contracts.publishedValue,
      signedAt: contracts.signedAt, sourceUrl: contracts.sourceUrl,
    }).from(contracts).where(where).orderBy(sort(contracts.signedAt), sort(contracts.id)).limit(contractPageSize + 1);
  const results = rows.slice(0, contractPageSize);
  const last = results.at(-1);
  return {
    results,
    nextCursor: rows.length > contractPageSize && last ? last.signedAt + "|" + last.id : null,
  };
}

const readCoverage = cachePublicAggregate("contract-coverage-v1", async () => {
  const [coverage] = await connectDatabase()
    .select({ total: count(), first: min(contracts.signedAt), last: max(contracts.signedAt) }).from(contracts);
  return coverage;
});

export async function searchContracts(filters: ContractSearch) {
  const [page, coverage] = await Promise.all([listContracts(filters), readCoverage()]);
  return { ...page, coverage };
}
