import { readCoverage } from "./coverage";
import { and, asc, desc, eq, gte, ilike, lt, lte, or, sql } from "drizzle-orm";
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
  const boundary = recent ? sql`<` : sql`>`;
  const sort = recent ? desc : asc;
  let after;
  if (filters.cursor) {
    const [signedAt, id] = filters.cursor.split("|");
    // Compare the indexed columns as a pair so PostgreSQL can seek to the cursor.
    after = sql`(${contracts.signedAt}, ${contracts.id}) ${boundary} (${signedDate(signedAt)}, ${id})`;
  }

  const q = contains(filters.q);
  const where = and(
    filters.q ? or(ilike(contracts.id, q), ilike(contracts.reference, q), ilike(contracts.entityName, q), ilike(contracts.subject, q)) : undefined,
    filters.codigoEntidad ? eq(contracts.entityCode, filters.codigoEntidad) : undefined,
    filters.entidad ? ilike(contracts.entityName, contains(filters.entidad)) : undefined,
    filters.proveedor ? eq(contracts.supplierCode, filters.proveedor) : undefined,
    filters.departamentoExacto ? eq(contracts.department, filters.departamentoExacto) : undefined,
    filters.departamento ? ilike(contracts.department, contains(filters.departamento)) : undefined,
    filters.municipioExacto ? eq(contracts.municipality, filters.municipioExacto) : undefined,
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

export async function searchContracts(filters: ContractSearch) {
  const [page, coverage] = await Promise.all([listContracts(filters), readCoverage()]);
  return { ...page, coverage };
}
