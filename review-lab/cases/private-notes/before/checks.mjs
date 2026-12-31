import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from './src/app.mjs';

const createNotes = () => new Map([[1, { ownerId: 'ana', text: 'Buy tea' }]]);

test('an owner reads and deletes a note', () => {
  const handle = createApp(createNotes());
  assert.equal(handle({ method: 'GET', noteId: 1, userId: 'ana' }).body, 'Buy tea');
  assert.equal(handle({ method: 'DELETE', noteId: 1, userId: 'ana' }).status, 204);
  assert.equal(handle({ method: 'GET', noteId: 1, userId: 'ana' }).status, 404);
});

test('hides a note from other people', () => {
  const handle = createApp(createNotes());
  assert.equal(handle({ method: 'GET', noteId: 1, userId: 'ben' }).status, 404);
});
