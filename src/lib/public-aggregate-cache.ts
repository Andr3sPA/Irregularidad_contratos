import { unstable_cache } from "next/cache";

// Only cache public aggregates with a fixed set of keys.
export function cachePublicAggregate<T, Args extends readonly unknown[] = []>(
  key: string,
  load: (...args: Args) => Promise<T>,
  revalidate = 300,
) {
  return unstable_cache((...args: Args) => load(...args), ["rastro-publico", key], { revalidate });
}
