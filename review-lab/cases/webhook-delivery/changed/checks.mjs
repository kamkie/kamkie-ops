import assert from 'node:assert/strict';
import test from 'node:test';
import { sendWebhook } from './src/send.mjs';
import { readSettings } from './src/settings.mjs';

async function timeoutFor(env) {
  let used;
  const request = async (_url, options) => {
    used = options.timeout;
    return { status: 204 };
  };
  const delivery = { url: 'https://hooks.example/orders', payload: { order: 7 } };
  assert.equal(await sendWebhook(request, delivery, readSettings(env)), true);
  return used;
}

test('uses the configured timeout', async () => {
  assert.equal(await timeoutFor({ DELIVERY_TIMEOUT_SECONDS: '5' }), 5000);
});

test('waits thirty seconds by default', async () => {
  assert.equal(await timeoutFor({}), 30000);
});

test('accepts half a second', async () => {
  assert.equal(await timeoutFor({ DELIVERY_TIMEOUT_SECONDS: '0.5' }), 500);
});
