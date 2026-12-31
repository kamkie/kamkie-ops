---
title: Release to a few before everyone
verdict: keep
authority: recommendation
why: Real use finds what tests miss, and a small group limits the harm
do: Choose the group, the signal and the waiting time before you start
checked: 2026-12-31
related: config-change-everywhere-at-once, untested-rollback, compare-old-and-new-paths
---

## Why it is tempting

Releasing to everyone is simpler, and the tests passed.

## Bad example

5% of visitors get the new version. Nobody looks at anything, and an hour later it goes to 100%.

## Good example

The new version serves 5% for one hour. The team compares completed bookings in both groups. The rate is the same, so it continues.

## Better idea

Choose a signal that a user would recognise, such as completed bookings. Error counts stay calm when people simply give up.

## Reconsider when

There are too few users to compare. Release to yourself first, repeat the example that matters and keep the old version ready.

## Sources

- [Canarying Releases](https://sre.google/workbook/canarying-releases/). Explains how to choose the group and the measurement. <!-- check: the canary deployment is performed on a much smaller subset of production -->
