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
  const [pairs, suppliers] = await db.batch([
    db.execute<Relationship>(sql`
      with cohort as (
        select entity_code, max(entity_name) as entity_name, count(*)::int as total
        from ${contracts} group by entity_code
      ), pairs as (
        select entity_code, supplier_code, count(*)::int as contracts,
          mode() within group (order by modality) as leading_modality
        from ${contracts} where nullif(btrim(supplier_code), '') is not null
        group by entity_code, supplier_code
        having count(*) > 1
      )
      select pairs.entity_code, cohort.entity_name, pairs.supplier_code, pairs.contracts,
        cohort.total as entity_total, pairs.leading_modality
      from pairs join cohort using (entity_code)
      order by pairs.contracts desc, pairs.entity_code, pairs.supplier_code
      limit 10
    `),
    db.execute<Reach>(sql`
      select supplier_code, count(distinct entity_code)::int as entities, count(*)::int as contracts
      from ${contracts} where nullif(btrim(supplier_code), '') is not null
      group by supplier_code
      having count(distinct entity_code) > 1
      order by entities desc, contracts desc, supplier_code
      limit 10
    `),
  ]);
  return { pairs: pairs.rows, suppliers: suppliers.rows };
}

export const readRelationships = cachePublicAggregate("relationships-v1", queryRelationships);
