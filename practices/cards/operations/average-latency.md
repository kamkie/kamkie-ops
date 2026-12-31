---
title: The average response time is fine
verdict: reject
authority: recommendation
why: An average hides the people who wait longest
do: Show the slowest 1% beside the middle, with the number of requests
checked: 2026-12-31
related: alert-on-every-cause, single-benchmark-run
---

## Why it is tempting

One line on one chart, and it is easy to explain.

## Bad example

The average is 100 milliseconds. One request in a hundred takes five seconds, and they belong to the members with the most reservations.

## Good example

The chart shows that half finish within 60 milliseconds and 99% within 5 seconds. The second number starts a useful conversation.

## Better idea

Open one slow request and see whose it is. A slow group with something in common is a bug report.

## Reconsider when

You plan total capacity. There an average is the right number.

## Sources

- [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/). Uses almost the same numbers to show the problem. <!-- check: 1% of requests might easily take 5 seconds -->
