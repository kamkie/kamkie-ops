# Private notes

Signed-in people can read and delete their own notes. An anonymous request gets 401. Someone else's note gets 404, so its existence stays private.

`createApp(notes)` is the only entry point. Handlers in `src/handlers.mjs` are internal.

Run the checks with `npm test`.
