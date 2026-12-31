export async function mapLimited(items, limit, work) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a positive integer');

  const results = new Array(items.length);
  let next = 0;
  let failed = false;

  async function runSlot() {
    while (!failed && next < items.length) {
      const index = next++;
      try {
        results[index] = await work(items[index], index);
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, runSlot));
  return results;
}
