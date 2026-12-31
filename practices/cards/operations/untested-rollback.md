---
title: If it fails, we will roll back
verdict: reject
authority: recommendation
why: The old version may not understand what the new one has already written
do: Rehearse the way back with data written by the new version
checked: 2026-12-31
related: expand-then-contract, untested-backup, gradual-rollout
---

## Why it is tempting

The deployment tool has a button for it.

## Bad example

The new release stores prices in cents. Rolling back brings back code that reads them as whole euros. A berth now costs 4,500 euros a night.

## Good example

In a test copy, the team installs the new version, makes a booking, goes back and opens that booking with the old version. It works, so the button is real.

## Better idea

Write down the point after which going back is impossible, and what you will do then. Repairing forwards is a good plan when it is written before the release.

## Reconsider when

The change writes nothing and the previous version is still running.

## Sources

- [Cloudflare, 2 July 2019 outage](https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/). The rollback plan itself was one of the contributing problems. <!-- check: The rollback plan required running the complete WAF build twice -->
