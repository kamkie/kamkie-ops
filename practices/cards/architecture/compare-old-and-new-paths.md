---
title: Run the new code beside the old and compare
verdict: adapt
authority: recommendation
why: It shows real differences safely for reads and doubles the effect of writes
do: Compare read-only results on real traffic and explain each difference
checked: 2026-12-31
related: rewrite-from-scratch, gradual-rollout
---

## Why it is tempting

Real traffic covers cases no test author would invent.

## Bad example

The comparison also runs the new "send confirmation" code. Every visitor receives two emails.

## Good example

The old price is shown to the visitor. The new price is calculated and only logged. In two days, 14 of 9,000 differ, all for bookings that cross a clock change.

## Better idea

Decide beforehand which differences are acceptable and how long the comparison runs. A comparison without an end date becomes a second production system.

## Reconsider when

The operation writes, sends or charges. Use a copy or a recorded sample instead.

## Sources

- [Scientist](https://github.com/github/scientist). A library for this pattern. For writes, it suggests comparing the results when they are read back. <!-- check: verify the results at read time -->
