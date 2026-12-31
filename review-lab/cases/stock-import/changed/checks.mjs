import assert from 'node:assert/strict';
import test from 'node:test';
import { importStock } from './src/import.mjs';

async function* linesOf(...lines) {
  yield* lines;
}

test('adds repeated products to existing stock', async () => {
  const stock = new Map([['TEA', 2]]);
  assert.equal(await importStock(stock, linesOf('TEA,3', 'CUP,1', 'TEA,4')), 3);
  assert.deepEqual([...stock], [['TEA', 9], ['CUP', 1]]);
});

test('names the invalid line', async () => {
  await assert.rejects(importStock(new Map(), linesOf('TEA,3', 'CUP,none')), /Line 2/);
});

test('stops reading at the invalid line', async () => {
  let reads = 0;
  async function* lines() {
    for (const line of ['TEA,3', 'broken', 'CUP,1']) {
      reads++;
      yield line;
    }
  }
  await assert.rejects(importStock(new Map(), lines()), /Line 2/);
  assert.equal(reads, 2);
});
