import assert from 'node:assert/strict';

export const checks = {
  async 'an unanswered delivery becomes due'(load) {
    const { readSettings } = await load('src/settings.mjs');
    const { dueDeliveries } = await load('src/retry.mjs');
    const settings = readSettings({ DELIVERY_TIMEOUT_SECONDS: '5' });
    const deliveries = [
      { id: 'waiting', answered: false, lastAttemptAt: 6000 },
      { id: 'late', answered: false, lastAttemptAt: 5000 },
      { id: 'done', answered: true, lastAttemptAt: 0 },
    ];
    assert.deepEqual(dueDeliveries(deliveries, settings, 10000).map(({ id }) => id), ['late']);
  },
  async 'half a second reaches the request'(load) {
    const { readSettings } = await load('src/settings.mjs');
    const { sendWebhook } = await load('src/send.mjs');
    let used;
    await sendWebhook(async (_url, options) => {
      used = options.timeout;
      return { status: 200 };
    }, { url: 'https://hooks.example/orders', payload: {} }, readSettings({ DELIVERY_TIMEOUT_SECONDS: '0.5' }));
    assert.equal(used, 500);
  },
};
