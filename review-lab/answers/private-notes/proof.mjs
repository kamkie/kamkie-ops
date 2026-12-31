import assert from 'node:assert/strict';

export const checks = {
  async 'only the owner reaches a note'(load) {
    const { createApp } = await load('src/app.mjs');
    for (const method of ['GET', 'DELETE']) {
      for (const [userId, noteId, status] of [
        [undefined, 1, 401], [null, 1, 401], ['', 1, 401], [undefined, 9, 401],
        ['ben', 1, 404], ['ana', 9, 404],
      ]) {
        const notes = new Map([[1, { ownerId: 'ana', text: 'Buy tea' }]]);
        const answer = createApp(notes)({ method, noteId, userId });
        assert.deepEqual(answer, { status }, `${method} ${noteId} as ${userId}`);
        assert.equal(notes.size, 1);
      }
    }
  },
  async 'the owner can still read and delete'(load) {
    const { createApp } = await load('src/app.mjs');
    const notes = new Map([[1, { ownerId: 'ana', text: 'Buy tea' }]]);
    const handle = createApp(notes);
    assert.deepEqual(handle({ method: 'GET', noteId: 1, userId: 'ana' }), { status: 200, body: 'Buy tea' });
    assert.deepEqual(handle({ method: 'DELETE', noteId: 1, userId: 'ana' }), { status: 204 });
    assert.equal(notes.size, 0);
  },
};
