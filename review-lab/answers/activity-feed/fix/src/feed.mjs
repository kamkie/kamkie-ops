const newestFirst = (a, b) => b.createdAt - a.createdAt || b.id - a.id;

export function listEvents(store, { limit = 20, cursor = null } = {}) {
  const [createdAt, id] = cursor === null ? [Infinity, Infinity] : cursor.split(':').map(Number);
  const remaining = store.events
    .filter((event) => event.createdAt < createdAt || (event.createdAt === createdAt && event.id < id))
    .sort(newestFirst);
  const events = remaining.slice(0, limit);
  const last = events.at(-1);
  return { events, nextCursor: remaining.length > events.length ? `${last.createdAt}:${last.id}` : null };
}
