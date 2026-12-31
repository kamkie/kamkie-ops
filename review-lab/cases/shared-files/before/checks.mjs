import assert from 'node:assert/strict';
import test from 'node:test';
import { download } from './src/download.mjs';

const store = {
  files: new Map([[1, { ownerId: 'ana', content: 'menu' }]]),
  shares: new Map(),
};

test('an owner downloads their file', () => {
  assert.deepEqual(download(store, { fileId: 1, userId: 'ana', now: 0 }), { status: 200, body: 'menu' });
});

test('another user is refused', () => {
  assert.equal(download(store, { fileId: 1, userId: 'ben', now: 0 }).status, 403);
});
