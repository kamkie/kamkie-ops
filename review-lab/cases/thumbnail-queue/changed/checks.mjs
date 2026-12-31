import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import test from 'node:test';
import { mapLimited } from './src/map-limited.mjs';

test('keeps input order', async () => {
  const result = await mapLimited([15, 5, 10], 2, async (delay) => {
    await wait(delay);
    return delay;
  });
  assert.deepEqual(result, [15, 5, 10]);
});

test('rejects when an item fails', async () => {
  await assert.rejects(mapLimited([1], 1, async () => { throw new Error('Bad image'); }), /Bad image/);
});

test('a slow item does not block the free slot', async () => {
  const started = [];
  let release;
  const slow = new Promise((resolve) => { release = resolve; });
  const all = mapLimited(['slow', 'b', 'c'], 2, async (item) => {
    started.push(item);
    if (item === 'slow') await slow;
  });
  await wait(5);
  assert.deepEqual(started, ['slow', 'b', 'c']);
  release();
  await all;
});
