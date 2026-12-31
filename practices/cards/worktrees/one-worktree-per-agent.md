---
title: A worktree for each agent, so they cannot collide
verdict: adapt
authority: recommendation
why: Files are separate while ports, databases and accounts are not
do: Give each worktree its own port and data as well
checked: 2026-12-31
related: stash-as-parking, multi-agent-by-default
---

## Why it is tempting

It is quick, it is built into Git and edits really do stop colliding.

## Bad example

Two agents run tests in two worktrees. Both use port 3000 and the same database. Each sees the other's bookings and "fixes" a bug that does not exist.

## Good example

The start script takes a number from the worktree's name and uses it for the port and the database name. Both test runs pass at the same time.

## Better idea

Write down what is still shared. The list usually includes a test account, a package cache and somebody's attention.

## Reconsider when

The tests use no ports, no shared services and no fixed file paths.

## Sources

- [Claude Code, Worktrees](https://code.claude.com/docs/en/worktrees). Describes the separation of files and what stays shared. <!-- check: What worktrees share with the main checkout -->
