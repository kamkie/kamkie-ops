---
title: Snapshot every page and accept the updates
verdict: reject
authority: recommendation
why: Nobody reads a 900-line diff, so the update command approves the bug
do: Assert the few facts that matter and keep snapshots small enough to read
checked: 2026-12-31
related: coverage-target, mock-the-boundary
---

## Why it is tempting

One line of code covers an entire page, and updating takes one command.

## Bad example

A style change alters 64 snapshots. The contributor runs the update. One of the 64 also lost its "Cancel booking" button.

## Good example

The test finds the "Cancel booking" button by name, presses it and checks the message. One small snapshot covers the 12-line text receipt.

## Better idea

Treat a snapshot as something a reviewer signs. If the diff would not fit on one screen, it is the wrong check.

## Reconsider when

The output is itself the product, such as generated code or a printed document, and someone compares it carefully.

## Sources

- [Jest, Snapshot Testing](https://jestjs.io/docs/snapshot-testing). Its own advice is to review snapshots as code and keep them short. <!-- check: Commit snapshots and review them as part of your regular code review process -->
