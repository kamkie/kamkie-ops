---
title: Reproduce the failure before changing code
verdict: keep
authority: recommendation
why: Without a failing case you cannot tell a fix from a coincidence
do: Make it fail on demand, save that input, then fix it
checked: 2026-12-31
related: one-example-end-to-end, root-cause-human-error
---

## Why it is tempting

The stack trace points at a suspicious line. Changing it takes a minute, and the reporter is waiting.

## Bad example

A sync error mentions a timeout. Someone doubles the timeout and closes the issue. The real cause was an entry with an emoji in its title, and the report returns next week.

## Good example

The contributor syncs entries one at a time until one fails, saves it as a fixture and watches the test fail. After the fix, the same fixture passes and a plain title still does.

## Better idea

If it will not reproduce, ship better evidence instead of a guess: log the entry ID and the size, then wait for the next occurrence with a named owner.

## Reconsider when

Users are being harmed right now and a rollback is available. Roll back first and reproduce afterwards.

## Sources

- [How to Report Bugs Effectively](https://www.chiark.greenend.org.uk/~sgtatham/bugs.html). The most useful report lets the programmer watch the failure happen. <!-- check: enable the programmer to see the program failing in front of them -->
