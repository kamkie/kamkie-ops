export async function mapLimited(items, limit, work) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a positive integer');

  const results = [];
  for (let start = 0; start < items.length; start += limit) {
    const batch = items.slice(start, start + limit);
    results.push(...await Promise.all(batch.map((item, offset) => work(item, start + offset))));
  }
  return results;
}
