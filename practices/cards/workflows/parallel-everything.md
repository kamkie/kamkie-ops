---
title: Start everything at once so nobody waits
verdict: reject
authority: recommendation
why: Ten half-finished changes deliver nothing and go out of date together
do: Set a small limit on unfinished work and finish before starting
checked: 2026-12-31
related: multi-agent-by-default, small-reviewable-changes
---

## Why it is tempting

Every task has an active owner and the board looks busy. With coding agents, starting another one costs almost nothing.

## Bad example

Nine branches are open against Day Log. Three touch the export format. Each waits for review by the same person, and every merge makes the others conflict.

## Good example

Three branches may be open. When all three wait for review, the next available person or agent reviews instead of starting a fourth.

## Better idea

Limit the scarce step. If one person approves changes, the limit is what they can review well in a day, however many agents can write code.

## Reconsider when

The tasks share no files, no reviewer and no release. Raise the limit and check whether finished work rises too.

## Sources

- [The Kanban Guide](https://kanbanguides.org/english/). Defines controlling work in progress as part of the system. <!-- check: A definition of how WIP will be controlled from started to finished -->
