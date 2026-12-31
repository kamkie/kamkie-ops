const TEN_MINUTES = 10 * 60 * 1000;

export function createRates(fetchRate, now = Date.now) {
  const cache = new Map();

  return async function getRate(currency) {
    const cached = cache.get(currency);
    if (cached && cached.expiresAt > now()) return cached.lookup;

    const lookup = fetchRate(currency);
    cache.set(currency, { lookup, expiresAt: now() + TEN_MINUTES });
    return lookup;
  };
}
