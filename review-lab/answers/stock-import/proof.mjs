import assert from 'node:assert/strict';

async function* linesOf(...lines) {
  yield* lines;
}

export const checks = {
  async 'a corrected file can be imported again'(load) {
    const { importStock } = await load('src/import.mjs');
    const stock = new Map([['TEA', 2]]);
    await assert.rejects(importStock(stock, linesOf('TEA,3', 'CUP,none')), /Line 2/);
    await importStock(stock, linesOf('TEA,3', 'CUP,1'));
    assert.deepEqual([...stock], [['TEA', 5], ['CUP', 1]]);
  },
  async 'reading stops at the invalid line'(load) {
    const { importStock } = await load('src/import.mjs');
    let reads = 0;
    async function* lines() {
      for (const line of ['broken', 'CUP,1']) {
        reads++;
        yield line;
      }
    }
    await assert.rejects(importStock(new Map(), lines()), /Line 1/);
    assert.equal(reads, 1);
  },
};
