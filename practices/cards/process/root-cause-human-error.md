---
title: Root cause, human error
verdict: reject
authority: recommendation
why: The next person will meet the same trap
do: Ask what made the mistake easy and what let it reach users
checked: 2026-12-31
related: reproduce-before-fixing, prompt-as-security-boundary
---

## Why it is tempting

It is true that someone typed the command, and it closes the report quickly.

## Bad example

"An operator deleted the wrong folder. The operator was reminded to be careful." The two folders are called `data` and `data2`.

## Good example

The report says the names differ by one character, the command showed no target and the backup was two days old. Three changes follow, each with an owner.

## Better idea

List at least three contributing conditions before discussing fixes. A single cause usually means the search stopped too early.

## Reconsider when

Someone acted with intent to harm. That goes to a different process, and the open door still needs closing.

## Sources

- [How Complex Systems Fail](https://how.complexsystems.fail/). Eighteen short observations from medicine that fit software well. <!-- check: there is no isolated -->
- [Postmortem Culture](https://sre.google/sre-book/postmortem-culture/). Describes how to write about causes without blaming people. <!-- check: it must focus on identifying the contributing causes of the incident -->
