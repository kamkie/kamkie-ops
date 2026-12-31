const TEN_MINUTES = 10 * 60 * 1000;

export function createRates(fetchRate, now = Date.now) {
  const cache = new Map();

  async function lookUp(currency, entry) {
    try {
      const rate = await fetchRate(currency);
      entry.expiresAt = now() + TEN_MINUTES;
      return rate;
    } catch (error) {
      cache.delete(currency);
      throw error;
    }
  }

  return async function getRate(currency) {
    const cached = cache.get(currency);
    if (cached && cached.expiresAt > now()) return cached.lookup;

    // A pending lookup is shared until its answer sets the expiry time.
    const entry = { expiresAt: Infinity };
    cache.set(currency, entry);
    entry.lookup = lookUp(currency, entry);
    return entry.lookup;
  };
}
