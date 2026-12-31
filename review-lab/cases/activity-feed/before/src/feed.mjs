const newestFirst = (a, b) => b.createdAt - a.createdAt || b.id - a.id;

export function listEvents(store, { limit = 20, cursor = null } = {}) {
  const offset = cursor === null ? 0 : Number(cursor);
  const ordered = [...store.events].sort(newestFirst);
  const events = ordered.slice(offset, offset + limit);
  const next = offset + events.length;
  return { events, nextCursor: next < ordered.length ? String(next) : null };
}
