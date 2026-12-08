import type { Sanction } from "../services/sources/secop";
import { cachePublicAggregate } from "./public-aggregate-cache";

export function cacheSanctionsLookup(
  load: (contractId: string) => Promise<Sanction[]>,
  revalidate = 300,
) {
  return cachePublicAggregate("contract-sanctions", load, revalidate);
}
