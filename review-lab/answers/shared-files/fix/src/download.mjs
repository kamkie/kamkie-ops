export function download(store, request) {
  const file = store.files.get(request.fileId);
  if (!file) return { status: 404 };

  if (request.token) {
    const share = store.shares.get(request.token);
    if (!share || share.fileId !== request.fileId || share.expiresAt <= request.now) return { status: 403 };
    return { status: 200, body: file.content };
  }

  if (file.ownerId !== request.userId) return { status: 403 };
  return { status: 200, body: file.content };
}
