---
title: It is only configuration, so release it everywhere
verdict: reject
authority: recommendation
why: Configuration changes behavior as surely as code does
do: Send it through the same small first step as code
checked: 2026-12-31
related: gradual-rollout, permanent-feature-flags
---

## Why it is tempting

There is nothing to build, and speed is the reason it is configuration.

## Bad example

One new filter rule goes to all servers in seconds. It is slow on a common address, and every server is busy at the same moment.

## Good example

The rule goes to one server for ten minutes. Its processor use doubles, so it goes no further.

## Better idea

Keep a fast route for emergencies and say who may use it. If it is used every week, the normal route is too slow.

## Reconsider when

An attack is under way and waiting is worse. Use the emergency route with someone watching.

## Sources

- [Cloudflare, 2 July 2019 outage](https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/). A rule went worldwide without a staged rollout. <!-- check: to go globally into production without a staged rollout -->
