const TEN_MINUTES = 10 * 60 * 1000;

export function createRates(fetchRate, now = Date.now) {
  const cache = new Map();

  return async function getRate(currency) {
    const cached = cache.get(currency);
    if (cached && cached.expiresAt > now()) return cached.lookup;

    const entry = { lookup: fetchRate(currency), expiresAt: now() + TEN_MINUTES };
    cache.set(currency, entry);
    try {
      return await entry.lookup;
    } catch (error) {
      if (cache.get(currency) === entry) cache.delete(currency);
      throw error;
    }
  };
}
