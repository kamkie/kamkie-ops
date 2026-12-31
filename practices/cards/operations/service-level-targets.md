---
title: Set formal reliability targets and error budgets
verdict: defer
authority: recommendation
why: A target nobody acts on is one more number on a page
do: Write one sentence about what users must be able to do and check it
checked: 2026-12-31
related: alert-on-every-cause, gradual-rollout
---

## Why it is tempting

Large companies use them, and "99.9%" sounds serious.

## Bad example

A club website promises 99.95%. Nobody knows what to do when it reaches 99.8%, so nothing happens.

## Good example

"A visitor can book a berth between 06:00 and 22:00." A small check tries it every ten minutes and tells one named person when it fails twice.

## Better idea

Agree on the consequence before the number. "If booking fails for more than an hour this month, we pause new features" is already an error budget.

## Reconsider when

Two groups regularly disagree about whether to build features or repair reliability.

## Sources

- [Implementing SLOs](https://sre.google/workbook/implementing-slos/). A step-by-step start, and what has to be agreed first. <!-- check: This commitment is formalized in an error budget policy -->
