---
title: It is only a minor version, so nothing can break
verdict: reject
authority: recommendation
why: The number states what the author intended, not what your code relies on
do: Run your own example against the new version
checked: 2026-12-31
related: expand-then-contract, contract-tests
---

## Why it is tempting

Semantic versioning exists so that you do not have to check.

## Bad example

A minor update sorts results by date instead of by insertion. The order was never promised. Day Log's weekly summary now lists Friday first.

## Good example

The update runs against a saved export. The order changes, the test fails and Day Log starts sorting for itself.

## Better idea

When you publish, treat visible habits such as order, wording and timing as things someone uses. Mention changes to them in the notes even when the contract never covered them.

## Reconsider when

The dependency is used in one place that your tests exercise completely.

## Sources

- [Hyrum's Law](https://www.hyrumslaw.com/). With enough users, every visible behavior has someone depending on it. <!-- check: all observable behaviors of your system will be depended on by somebody -->
- [Semantic Versioning](https://semver.org/). Defines what each number is supposed to promise. <!-- check: in a backward compatible manner -->
