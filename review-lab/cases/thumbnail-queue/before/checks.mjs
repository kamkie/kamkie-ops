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
