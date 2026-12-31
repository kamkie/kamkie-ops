function findOwnNote(notes, request) {
  const note = notes.get(request.noteId);
  return note?.ownerId === request.userId ? note : undefined;
}

export function readNote(notes, request) {
  if (!request.userId) return { status: 401 };
  const note = findOwnNote(notes, request);
  return note ? { status: 200, body: note.text } : { status: 404 };
}

export function deleteNote(notes, request) {
  if (!request.userId) return { status: 401 };
  if (!findOwnNote(notes, request)) return { status: 404 };
  notes.delete(request.noteId);
  return { status: 204 };
}
