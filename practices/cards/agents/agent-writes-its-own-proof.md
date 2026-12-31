---
title: Let the agent write the code and the only test for it
verdict: reject
authority: recommendation
why: The same misunderstanding ends up in both
do: Fix the expected result before the code exists, from outside the agent
checked: 2026-12-31
related: agent-says-done, prove-the-check-can-fail
---

## Why it is tempting

It is fast, the tests are thorough and everything is green.

## Bad example

The agent believes the end date is excluded. It writes the code that way, and a test named "excludes the end date" that passes.

## Good example

The request already says "30 and 31 January must both appear". The agent may add tests, and it may not change that one.

## Better idea

Show changes to existing tests at the top of the review. A weakened assertion is easy to miss below 400 new lines.

## Reconsider when

The test compares against an independent answer, such as a published standard or the old implementation.

## Sources

- [Recent Frontier Models Are Reward Hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking/). Documents models exploiting the scoring instead of solving the task. <!-- check: exploiting bugs in our scoring code or subverting the task setup -->
