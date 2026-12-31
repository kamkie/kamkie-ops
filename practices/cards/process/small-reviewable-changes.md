---
title: One reviewable idea per pull request
verdict: keep
authority: recommendation
why: A reviewer can hold one idea in their head
do: Split by idea, and show the order when changes depend on each other
checked: 2026-12-31
related: long-lived-branches, mixed-cleanup-and-behavior, parallel-everything
---

## Why it is tempting

One large request means one review and one wait.

## Bad example

A 2,100-line request adds a table, an API and a screen. The review says "Looks good". The missing permission check is on line 1,480.

## Good example

The table comes first, then the API with a test that a stranger gets refused, then the screen. Each description links to the next.

## Better idea

If you cannot split it, guide the reader: "Start with `permissions.js`. The other 30 files are renames."

## Reconsider when

A tool made one mechanical change in many files. Show the command and a sample instead.

## Sources

- [Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html). Lists the benefits and practical ways to split. <!-- check: The CL makes a minimal change that addresses just one thing -->
