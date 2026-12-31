---
title: Choose technology you already know how to repair
verdict: keep
authority: recommendation
why: The hard part of a new tool is the night it breaks
do: Name the one thing worth a new tool and keep everything else familiar
checked: 2026-12-31
related: microservices-from-the-start, event-sourcing-by-default
---

## Why it is tempting

The new tool solves today's problem beautifully, and learning it is fun.

## Bad example

Seed Library, with 300 members, adds a graph database for "people also borrowed". Nobody on the team has ever restored one.

## Good example

The feature is one query in the existing database and takes 40 milliseconds. The team spends its curiosity on offline mode, which visitors actually asked for.

## Better idea

Ask how you would do it with what you have. If the answer is merely ugly, keep it. If it is impossible, you have found a good reason.

## Reconsider when

The familiar tool has failed at a measured limit, and two people can operate the new one.

## Sources

- [Choose Boring Technology](https://mcfunley.com/choose-boring-technology). Suggests a small fixed budget for novelty. <!-- check: every company gets about three innovation tokens -->
- [Appropriate Uses For SQLite](https://sqlite.org/whentouse.html). A model of a tool that says plainly where it does not fit. <!-- check: SQLite is not directly comparable to client/server SQL database engines -->
