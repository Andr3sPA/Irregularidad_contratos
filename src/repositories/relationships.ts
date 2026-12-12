import { cachePublicAggregate } from "../lib/public-aggregate-cache";
import { sql } from "drizzle-orm";
import { connectDatabase } from "../db/client";
import { secopContracts as contracts } from "../db/schema";

type Relationship = {
  entity_code: string; entity_name: string | null; supplier_code: string;
  contracts: number; entity_total: number; leading_modality: string | null;
};

type Reach = { supplier_code: string; entities: number; contracts: number };

async function queryRelationships() {
  const db = connectDatabase();
  const { rows: [report] } = await db.execute<{ pairs: Relationship[]; suppliers: Reach[] }>(sql`
      with pairs as (
        select entity_code, supplier_code, count(*)::int as contracts
        from ${contracts} where nullif(btrim(supplier_code), '') is not null
        group by entity_code, supplier_code
      ), top_pairs as (
        select entity_code, supplier_code, contracts from pairs
        where pairs.contracts > 1
        order by pairs.contracts desc, pairs.entity_code, pairs.supplier_code
        limit 10
      ), cohort as (
        select c.entity_code, max(c.entity_name) as entity_name, count(*)::int as total
        from ${contracts} c
        join (select distinct entity_code from top_pairs) featured using (entity_code)
        group by c.entity_code
      ), modalities as (
        select c.entity_code, c.supplier_code, mode() within group (order by c.modality) as leading_modality
        from ${contracts} c join top_pairs using (entity_code, supplier_code)
        group by c.entity_code, c.supplier_code
      ), relationship_report as (
        select p.entity_code, cohort.entity_name, p.supplier_code, p.contracts,
          cohort.total as entity_total, modalities.leading_modality
        from top_pairs p join cohort using (entity_code) join modalities using (entity_code, supplier_code)
      ), top_suppliers as (
        select supplier_code, count(*)::int as entities, sum(contracts)::int as contracts
        from pairs
        group by supplier_code
        having count(*) > 1
        order by entities desc, contracts desc, supplier_code
        limit 10
      )
      select
        coalesce((select json_agg(p order by p.contracts desc, p.entity_code, p.supplier_code) from relationship_report p), '[]'::json) as pairs,
        coalesce((select json_agg(s order by s.entities desc, s.contracts desc, s.supplier_code) from top_suppliers s), '[]'::json) as suppliers
  `);
  return report;
}

export const readRelationships = cachePublicAggregate("relationships-v1", queryRelationships);
