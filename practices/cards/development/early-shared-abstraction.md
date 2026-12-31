---
title: Extract shared code at the second copy
verdict: reject
authority: recommendation
why: Two similar pieces often change for different reasons
do: Keep the copies until you can name the rule they share
checked: 2026-12-31
related: boring-technology, tiny-dependency-for-everything
---

## Why it is tempting

Duplication is easy to spot and easy to criticise. A helper looks like tidiness.

## Bad example

Two screens format a date range, so they get `formatRange()`. Six months later it takes five flags, and each screen passes a different combination. Changing one breaks the other.

## Good example

The copies stay. When a third screen needs the same rule, "a range includes its last day", that rule becomes a function with that name. The layout around it stays separate.

## Better idea

To repair a bad abstraction, go backwards first. Paste it into each caller, delete the branches that caller never uses, and see what is still the same.

## Reconsider when

The copies encode one legal, financial or security rule. A single wrong copy would be a defect, so share it now.

## Sources

- [The Wrong Abstraction](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction). Explains how shared code collects conditions, and how to back out. <!-- check: prefer duplication over the wrong abstraction -->
