---
title: Watch every new check fail once
verdict: keep
authority: recommendation
why: A check that cannot fail looks exactly like a check that passed
do: Break the behavior on purpose, see red, restore it, see green
checked: 2026-12-31
related: coverage-target, one-example-end-to-end, exit-code-means-success
---

## Why it is tempting

The test passed the first time and the deadline is close. Breaking working code feels backwards.

## Bad example

A new test looks for the text "31" in the export. It passes. It would also pass on the broken version, because "31" appears in the file name.

## Good example

The contributor puts the old comparison back. The test fails with "expected 2 entries, got 1". They restore the fix and it passes. The pull request mentions both results.

## Better idea

For important code, let a mutation tool make the breaks. Run it on changed lines only, or the list becomes too long for anyone to read.

## Reconsider when

The check is a compiler or type error, where the failure is already certain.

## Sources

- [Stryker](https://stryker-mutator.io/docs/). Inserts small bugs and reports which ones no test noticed. <!-- check: automatically inserted into your production code -->
- [Mutation Testing at Google](https://research.google/pubs/state-of-mutation-testing-at-google/). Shows results during code review instead of as one big report. <!-- check: We focus on a code-review based approach -->
