---
title: Let the agent remember lessons by itself
verdict: defer
authority: recommendation
why: One wrong conclusion quietly shapes every later session
do: Save a lesson only after it recurs, in a file people review
checked: 2026-12-31
related: everything-in-context, huge-instruction-file
---

## Why it is tempting

The agent stops repeating mistakes, and nobody has to write anything down.

## Bad example

A test fails because the disk is full. The agent remembers "the export test is unreliable" and skips it for a month.

## Good example

After the second occurrence, a pull request adds a check for free disk space. The lesson is now a clear message that everyone gets.

## Better idea

Prefer a fix, then a check, then a written rule. Memory is the last choice, and it needs a date.

## Reconsider when

Remembered notes are visible, dated, easy to delete, and a comparison shows fewer repeated corrections.

## Sources

- [Claude Code, Memory](https://code.claude.com/docs/en/memory). Shows one product's automatic memory and its limits. <!-- check: Claude treats CLAUDE.md files and auto memory as context -->
