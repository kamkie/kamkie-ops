import assert from 'node:assert/strict';
import test from 'node:test';
import { createRates } from './src/rates.mjs';

test('reuses an answer for ten minutes', async () => {
  let time = 0;
  let calls = 0;
  const getRate = createRates(async () => ++calls, () => time);

  assert.equal(await getRate('EUR'), 1);
  time = 9 * 60 * 1000;
  assert.equal(await getRate('EUR'), 1);
  time = 11 * 60 * 1000;
  assert.equal(await getRate('EUR'), 2);
});

test('reports a failed lookup', async () => {
  const getRate = createRates(async () => { throw new Error('Provider is down'); });
  await assert.rejects(getRate('EUR'), /Provider is down/);
});

test('simultaneous callers share one lookup', async () => {
  let calls = 0;
  const getRate = createRates(async () => ++calls);
  assert.deepEqual(await Promise.all([getRate('EUR'), getRate('EUR')]), [1, 1]);
  assert.equal(calls, 1);
});
