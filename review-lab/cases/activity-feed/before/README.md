# Activity feed

`listEvents(store, { limit, cursor })` returns events newest first with a `nextCursor`. A reader that follows `nextCursor` until it is `null` sees every event that existed when it started, once.

`importEvents(store, titles, now)` adds events from another system. `addEvent` records one at a time.

Run the checks with `npm test`.
