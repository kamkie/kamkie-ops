import assert from 'node:assert/strict';

const createFiles = () => ({
  files: new Map([
    [1, { ownerId: 'ana', content: 'menu' }],
    [2, { ownerId: 'ben', content: 'diary' }],
  ]),
  shares: new Map(),
});

export const checks = {
  async 'a link does not open another file'(load) {
    const { download } = await load('src/download.mjs');
    const { createShare } = await load('src/shares.mjs');
    const store = createFiles();
    const token = createShare(store, { userId: 'ana', fileId: 1, expiresAt: 100 });
    const answer = download(store, { fileId: 2, token, now: 0 });
    assert.notEqual(answer.status, 200);
    assert.equal(answer.body, undefined);
  },
  async 'a link opens the file it was created for'(load) {
    const { download } = await load('src/download.mjs');
    const { createShare } = await load('src/shares.mjs');
    const store = createFiles();
    const token = createShare(store, { userId: 'ana', fileId: 1, expiresAt: 100 });
    assert.equal(download(store, { fileId: 1, token, now: 0 }).body, 'menu');
  },
};
