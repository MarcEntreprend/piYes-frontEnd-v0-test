// lib/data/cache.ts
//
// Wrapper de cache TTL (port v0 cacheService, version minimale).
// stale-on-error : si le loader échoue pendant un refresh, on sert l'ancienne
// valeur au lieu de planter. Prêt à envelopper les futurs loaders API.

export function cachedStore<T>(loader: () => T, ttlMs = 5 * 60_000) {
  let value: T | null = null
  let fetchedAt = 0

  return {
    /** Lit le cache ; refresh si expiré ou forcé. En cas d'erreur → stale. */
    get(force = false): T {
      const now = Date.now()
      if (force || value === null || now - fetchedAt > ttlMs) {
        try {
          value = loader()
          fetchedAt = now
        } catch {
          // stale-on-error : on garde l'ancienne valeur
        }
      }
      return value as T
    },

    set(next: T) {
      value = next
      fetchedAt = Date.now()
    },

    invalidate() {
      fetchedAt = 0
    },
  }
}
