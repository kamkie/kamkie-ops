export function createStore() {
  return { events: [], lastId: 0 };
}

export function addEvent(store, title, createdAt) {
  const event = { id: ++store.lastId, title, createdAt };
  store.events.push(event);
  return event;
}

export function importEvents(store, titles, now) {
  return titles.map((title) => addEvent(store, title, now));
}
