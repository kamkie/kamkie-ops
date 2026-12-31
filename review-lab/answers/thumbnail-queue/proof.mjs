import assert from 'node:assert/strict';
import { setImmediate as turn } from 'node:timers/promises';

export const checks = {
  async 'every item runs once, in order and within the limit'(load) {
    const { mapLimited } = await load('src/map-limited.mjs');
    for (const limit of [1, 2, 3, 7, 50]) {
      const items = Array.from({ length: 23 }, (_, index) => index);
      const calls = [];
      let active = 0;
      let peak = 0;
      const result = await mapLimited(items, limit, async (item, index) => {
        calls.push(index);
        peak = Math.max(peak, ++active);
        for (let turns = 0; turns < (item * 7) % 5; turns++) await turn();
        active--;
        return item * 2;
      });
      assert.deepEqual(result, items.map((item) => item * 2));
      assert.deepEqual([...calls].sort((a, b) => a - b), items);
      assert.ok(peak <= limit, `${peak} items ran with a limit of ${limit}`);
    }
    assert.deepEqual(await mapLimited([], 3, () => assert.fail('nothing to do')), []);
  },
  async 'a failure stops new items and reports the first error'(load) {
    const { mapLimited } = await load('src/map-limited.mjs');
    const started = [];
    await assert.rejects(mapLimited(['a', 'b', 'c', 'd'], 2, async (item) => {
      started.push(item);
      if (item === 'a') throw new Error('first');
      await turn();
      if (item === 'b') throw new Error('second');
    }), /first/);
    for (let turns = 0; turns < 5; turns++) await turn();
    assert.deepEqual(started, ['a', 'b']);
  },
  async 'items finishing together with a failure start at most one more'(load) {
    const { mapLimited } = await load('src/map-limited.mjs');
    const started = [];
    await assert.rejects(mapLimited([0, 1, 2, 3, 4, 5], 2, async (item) => {
      started.push(item);
      if (item === 1) throw new Error('failed');
    }), /failed/);
    for (let turns = 0; turns < 5; turns++) await turn();
    assert.ok(started.length <= 3, `started ${started}`);
  },
  async 'a free slot takes the next item'(load) {
    const { mapLimited } = await load('src/map-limited.mjs');
    const started = [];
    let release;
    const slow = new Promise((resolve) => { release = resolve; });
    const all = mapLimited(['slow', 'b', 'c'], 2, async (item) => {
      started.push(item);
      if (item === 'slow') await slow;
    });
    for (let turns = 0; turns < 5; turns++) await turn();
    release();
    const before = [...started];
    await all;
    assert.deepEqual(before, ['slow', 'b', 'c']);
  },
};
