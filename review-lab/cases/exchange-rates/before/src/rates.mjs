const TEN_MINUTES = 10 * 60 * 1000;

export function createRates(fetchRate, now = Date.now) {
  const cache = new Map();

  return async function getRate(currency) {
    const cached = cache.get(currency);
    if (cached && cached.expiresAt > now()) return cached.rate;

    const rate = await fetchRate(currency);
    cache.set(currency, { rate, expiresAt: now() + TEN_MINUTES });
    return rate;
  };
}
