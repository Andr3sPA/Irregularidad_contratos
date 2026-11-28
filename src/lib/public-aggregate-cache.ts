import { unstable_cache } from "next/cache";

// Only cache public aggregates with a fixed set of keys.
export function cachePublicAggregate<T>(key: string, load: () => Promise<T>) {
  return unstable_cache(load, ["rastro-publico", key], { revalidate: 300 });
}
