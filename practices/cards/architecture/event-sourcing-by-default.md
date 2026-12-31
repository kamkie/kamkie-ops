---
title: Store every event instead of the current state
verdict: defer
authority: recommendation
why: You gain a full history and pay for it in every later change
do: Keep ordinary tables and add a history table where people ask what happened
checked: 2026-12-31
related: boring-technology, dual-write
---

## Why it is tempting

Never losing information sounds obviously right, and rebuilding any past state is impressive.

## Bad example

A settings page is stored as events. Changing one field's meaning needs code for four old event shapes.

## Good example

Harbor keeps bookings in a table. Each price change also adds a row with the old value, the new one, who and why. That answers every question the office has asked.

## Better idea

Write down three questions the history must answer. If a history table answers all three, stop there.

## Reconsider when

Replaying the past is the product itself, as in accounting, or auditors need to rebuild state at any moment.

## Sources

- [Event Sourcing pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing). Lists good fits, bad fits and the cost of leaving. <!-- check: Event sourcing is a complex pattern that introduces significant trade-offs -->
