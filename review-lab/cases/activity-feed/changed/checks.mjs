import assert from 'node:assert/strict';
import test from 'node:test';
import { listEvents } from './src/feed.mjs';
import { addEvent, createStore } from './src/store.mjs';

test('follows pages from newest to oldest', () => {
  const store = createStore();
  for (let day = 1; day <= 5; day++) addEvent(store, `Day ${day}`, day * 1000);

  const first = listEvents(store, { limit: 2 });
  const second = listEvents(store, { limit: 2, cursor: first.nextCursor });
  const third = listEvents(store, { limit: 2, cursor: second.nextCursor });

  assert.deepEqual(
    [first, second, third].map((page) => page.events.map((event) => event.title)),
    [['Day 5', 'Day 4'], ['Day 3', 'Day 2'], ['Day 1']],
  );
  assert.equal(third.nextCursor, null);
});

test('a new event does not repeat an old one on the next page', () => {
  const store = createStore();
  for (let day = 1; day <= 4; day++) addEvent(store, `Day ${day}`, day * 1000);

  const first = listEvents(store, { limit: 2 });
  addEvent(store, 'Day 5', 5000);
  const second = listEvents(store, { limit: 2, cursor: first.nextCursor });

  assert.deepEqual(second.events.map((event) => event.title), ['Day 2', 'Day 1']);
});
