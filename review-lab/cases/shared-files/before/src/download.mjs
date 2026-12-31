export function download(store, request) {
  const file = store.files.get(request.fileId);
  if (!file) return { status: 404 };

  if (file.ownerId !== request.userId) return { status: 403 };
  return { status: 200, body: file.content };
}
