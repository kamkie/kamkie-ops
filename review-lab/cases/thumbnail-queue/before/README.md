# Thumbnail queue

`mapLimited(items, limit, work)` runs `work(item, index)` for every item.

- At most `limit` items are in progress at once.
- Results come back in input order.
- After a failure no new item starts, and the call rejects with the first error. Work already in progress is left to finish.

Run the checks with `npm test`.
