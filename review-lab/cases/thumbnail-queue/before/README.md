# Thumbnail queue

`mapLimited(items, limit, work)` runs `work(item, index)` for every item.

- At most `limit` items are in progress at once.
- Results come back in input order.
- Once the queue has handled a failure it starts no new item. An item that finishes at the same moment can still hand its slot to one more. Work in progress is left to finish, and the call rejects with the first error.

Run the checks with `npm test`.
