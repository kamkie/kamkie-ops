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
  async 'simultaneous callers share one lookup'(load) {
    const { createRates } = await load('src/rates.mjs');
    let calls = 0;
    const getRate = createRates(async () => ++calls, () => 0);
    await Promise.all([getRate('EUR'), getRate('EUR')]);
    assert.equal(calls, 1);
  },
};
