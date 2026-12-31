import assert from 'node:assert/strict';

export const checks = {
  async 'an import with one timestamp is read completely'(load) {
    const { listEvents } = await load('src/feed.mjs');
    const { createStore, importEvents } = await load('src/store.mjs');
    const store = createStore();
    importEvents(store, ['a', 'b', 'c', 'd', 'e'], 1000);
    const seen = [];
    let cursor = null;
    let pages = 0;
    do {
      const page = listEvents(store, { limit: 2, cursor });
      seen.push(...page.events.map((event) => event.title));
      cursor = page.nextCursor;
      assert.ok(++pages < 10, 'paging never ends');
    } while (cursor !== null);
    assert.deepEqual(seen, ['e', 'd', 'c', 'b', 'a']);
  },
  async 'an event added between pages does not repeat an old one'(load) {
    const { listEvents } = await load('src/feed.mjs');
    const { createStore, addEvent } = await load('src/store.mjs');
    const store = createStore();
    for (let day = 1; day <= 4; day++) addEvent(store, `Day ${day}`, day * 1000);
    const first = listEvents(store, { limit: 2 });
    addEvent(store, 'Day 5', 5000);
    const second = listEvents(store, { limit: 2, cursor: first.nextCursor });
    assert.deepEqual(second.events.map((event) => event.title), ['Day 2', 'Day 1']);
  },
};
