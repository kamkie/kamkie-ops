---
title: Give the agent all the files, just in case
verdict: reject
authority: recommendation
why: Extra text makes the important part easier to miss
do: Start with the question and the owning files, and let the agent look up the rest
checked: 2026-12-31
related: huge-instruction-file, automatic-memory
---

## Why it is tempting

The context window is enormous, and leaving something out feels risky.

## Bad example

Forty files and a week of chat go in. The agent follows a plan from Monday that was dropped on Wednesday.

## Good example

The agent gets the failing example, two files and the current decision. It searches for the third file when it needs it.

## Better idea

When a long session starts to wander, write a short handoff with the goal, the decisions and the next step. Then start fresh from that.

## Reconsider when

The task is to compare or search the whole set, such as finding every use of a field. Ask for a list with locations and check a few.

## Sources

- [Context Rot](https://research.trychroma.com/context-rot). Tests of 18 models found less reliable results as input grew, even on simple tasks. <!-- check: performance grows increasingly unreliable as input length grows -->
