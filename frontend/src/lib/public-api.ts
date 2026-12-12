import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { fetchPublicJson, normalizePublicEndpoint, PublicApiError } from "./public-api-policy";

export const backendApiUrl = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");
const publicDataTag = "portfolio-public-data-v1";
const configuredLifetime = Number(process.env.PUBLIC_API_CACHE_SECONDS || 60);
const cacheSeconds = Number.isFinite(configuredLifetime) ? Math.max(1, Math.min(3600, configuredLifetime)) : 60;
const pending = new Map<string, Promise<unknown>>();
let publicDataGeneration = 0;

// Coalesce concurrent cache misses while a sleeping API starts up. Only successful
// JSON reaches Next's persistent Data Cache; failed refreshes keep the last good data.
async function fetchCoalesced(origin: string, endpoint: string, generation: number): Promise<unknown> {
  const key = `${generation}:${origin}${endpoint}`;
  const existing = pending.get(key);
  if (existing) return existing;
  const request = fetchPublicJson(origin, endpoint);
  pending.set(key, request);
  try { return await request; }
  finally { if (pending.get(key) === request) pending.delete(key); }
}

const readCached = unstable_cache(fetchCoalesced, ["portfolio-public-json-v2"], {
  revalidate: cacheSeconds,
  tags: [publicDataTag],
});

export async function readPublicApi<T>(endpoint: string): Promise<T> {
  const normalized = normalizePublicEndpoint(endpoint);
  if (!normalized) throw new PublicApiError("This public resource is not available.", 400);
  return await readCached(backendApiUrl, normalized, publicDataGeneration) as T;
}

export function invalidatePublicData() {
  // A successful CMS write must not serve the old portrait, unpublished post or
  // removed image while revalidating in the background.
  // A pre-write fetch may still be resolving when invalidation runs. Move future
  // reads to a new cache key before expiring the older, in-flight cache entries.
  publicDataGeneration += 1;
  revalidateTag(publicDataTag, { expire: 0 });
}
