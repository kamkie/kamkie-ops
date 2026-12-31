const newestFirst = (a, b) => b.createdAt - a.createdAt || b.id - a.id;

export function listEvents(store, { limit = 20, cursor = null } = {}) {
  const remaining = store.events
    .filter((event) => cursor === null || event.createdAt < Number(cursor))
    .sort(newestFirst);
  const events = remaining.slice(0, limit);
  const hasMore = remaining.length > events.length;
  return { events, nextCursor: hasMore ? String(events.at(-1).createdAt) : null };
}
