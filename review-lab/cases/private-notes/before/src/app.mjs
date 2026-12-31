import { deleteNote, readNote } from './handlers.mjs';

const routes = { GET: readNote, DELETE: deleteNote };

export function createApp(notes) {
  return function handle(request) {
    if (!request.userId) return { status: 401 };
    const route = Object.hasOwn(routes, request.method) ? routes[request.method] : null;
    if (!route) return { status: 405 };
    return route(notes, request);
  };
}
