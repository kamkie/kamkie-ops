import assert from 'node:assert/strict';

export const checks = {
  async 'the call after a failure asks again'(load) {
    const { createRates } = await load('src/rates.mjs');
    let calls = 0;
    const getRate = createRates(async () => {
      if (++calls === 1) throw new Error('Provider is down');
      return 4.2;
    }, () => 0);
    await assert.rejects(getRate('EUR'), /Provider is down/);
    assert.equal(await getRate('EUR'), 4.2);
  },
  async 'a slow answer is reused for ten minutes after it arrives'(load) {
    const { createRates } = await load('src/rates.mjs');
    let time = 0;
    let calls = 0;
    const getRate = createRates(async () => {
      calls++;
      await null;
      time += 60000;
      return 4.2;
    }, () => time);
    await getRate('EUR');
    time += 599999;
    await getRate('EUR');
    assert.equal(calls, 1);
    time += 1;
    await getRate('EUR');
    assert.equal(calls, 2);
  },
  async 'simultaneous callers share one lookup'(load) {
    const { createRates } = await load('src/rates.mjs');
    let calls = 0;
    const getRate = createRates(async () => ++calls, () => 0);
    await Promise.all([getRate('EUR'), getRate('EUR')]);
    assert.equal(calls, 1);
  },
};
