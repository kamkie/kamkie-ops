import { randomUUID } from 'node:crypto';

export function createShare(store, { userId, fileId, expiresAt }) {
  const file = store.files.get(fileId);
  if (!file || file.ownerId !== userId) throw new Error('Only the owner can share this file');
  const token = randomUUID();
  store.shares.set(token, { fileId, expiresAt });
  return token;
}
