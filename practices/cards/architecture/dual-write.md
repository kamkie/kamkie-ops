---
title: Save to the database, then send the message
verdict: reject
authority: recommendation
why: A crash between the two leaves them disagreeing forever
do: Save the message in the same transaction and send it afterwards
checked: 2026-12-31
related: exactly-once-delivery
---

## Why it is tempting

Two lines, easy to read, and it works every time on a laptop.

## Bad example

```js
await db.save(booking);
await queue.send('booking-created', booking.id);
```

The process restarts between the lines. The berth is booked, and the harbour office never hears about it.

## Good example

The booking and a row in `outgoing_messages` are saved together. A small loop sends unsent rows and marks them. If it stops halfway, it sends one message twice, and the receiver ignores the repeat.

## Better idea

For a small app, a nightly comparison of the two sides may be enough. It also finds mistakes the outbox cannot.

## Reconsider when

Losing the message does no harm, as with a page-view counter.

## Sources

- [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html). Describes the pattern and its main side effect. <!-- check: might publish a message more than once -->
