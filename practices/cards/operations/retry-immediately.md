---
title: If the call fails, try again straight away
verdict: reject
authority: recommendation
why: Everyone retries at once and keeps the struggling service down
do: Wait longer each time, add randomness and stop after a few attempts
checked: 2026-12-31
related: exactly-once-delivery, swallow-the-error
---

## Why it is tempting

Most failures are brief, and a loop is three lines.

## Bad example

The booking service restarts. 4,000 phones retry every second. Each time it comes up, they knock it over again.

## Good example

Each phone waits a random time up to 1, 2 and then 4 seconds. After the third attempt it shows "Harbor is not responding. Your booking is saved on this phone."

## Better idea

Retry in one layer only. Three layers that each try three times turn one tap into 27 calls.

## Reconsider when

The first retry goes to a different healthy server and the number of retries has a limit.

## Sources

- [Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/). Shows with simulations why the randomness matters. <!-- check: having every client compete in every round is wasteful -->
- [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/). Covers retry limits and layered retries. <!-- check: Limit retries per request -->
