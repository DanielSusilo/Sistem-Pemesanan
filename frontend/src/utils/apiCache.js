/**
 * apiCache.js
 * Stale-while-revalidate in-memory cache + request deduplication
 * - Terpisah per userId + role (tidak mencampur kasir dan customer)
 * - TTL berbeda per jenis data
 * - Otomatis dibersihkan saat logout / 401
 */

const cacheStore = new Map();
const inFlightStore = new Map();

export function getCacheTtlForPath(path) {
  if (path.startsWith('/cashier/categories') || path.startsWith('/categories')) return 60_000;
  if (path.startsWith('/cashier/variations') || path.startsWith('/variations')) return 60_000;
  if (path.startsWith('/cashier/menu') || path.startsWith('/menu')) return 45_000;
  if (path.startsWith('/recommendations/summary')) return 30_000;
  if (path.startsWith('/cashier/dashboard')) return 10_000;
  if (path.startsWith('/cashier/orders') || path.startsWith('/my/orders')) return 5_000;
  return 15_000;
}

export function buildCacheKey(namespace, path) {
  return `${namespace || 'anon'}::${path}`;
}

export function getCachedEntry(namespace, path) {
  const key = buildCacheKey(namespace, path);
  return cacheStore.get(key) || null;
}

export function setCachedEntry(namespace, path, data, ttlMs) {
  const key = buildCacheKey(namespace, path);
  cacheStore.set(key, {
    data,
    updatedAt: Date.now(),
    expiresAt: Date.now() + (ttlMs ?? getCacheTtlForPath(path))
  });
}

export function invalidateCacheByPrefixes(namespace, prefixes = []) {
  if (!prefixes.length) return;
  const nsPrefix = `${namespace || 'anon'}::`;
  for (const key of cacheStore.keys()) {
    if (!key.startsWith(nsPrefix)) continue;
    const path = key.slice(nsPrefix.length);
    if (prefixes.some((p) => path.startsWith(p))) {
      cacheStore.delete(key);
    }
  }
}

export function clearAllApiCache() {
  cacheStore.clear();
  inFlightStore.clear();
}

export async function deduplicatedFetch(namespace, path, fetcher) {
  const key = buildCacheKey(namespace, path);
  if (inFlightStore.has(key)) {
    return inFlightStore.get(key);
  }
  const promise = Promise.resolve()
    .then(() => fetcher())
    .finally(() => {
      inFlightStore.delete(key);
    });
  inFlightStore.set(key, promise);
  return promise;
}
