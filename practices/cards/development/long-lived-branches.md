---
title: Keep the feature on its own branch until it is finished
verdict: reject
authority: recommendation
why: The branch and the main line drift apart, and the conflict arrives at the end
do: Merge small, harmless steps and turn the feature on last
checked: 2026-12-31
related: small-reviewable-changes, merge-queue, permanent-feature-flags
---

## Why it is tempting

The main line stays clean and nobody sees half-finished work.

## Bad example

A new search lives on a branch for seven weeks. Main renames the entry model in week three. The final merge takes four days and quietly drops a permission check.

## Good example

The new index is merged first and used by nothing. The query follows behind a switch that is off. The last change is one line that turns it on.

## Better idea

If a branch has to live longer, merge main into it daily and count the days as a warning sign. A stack of small dependent changes is usually better.

## Reconsider when

You maintain an old release that only receives fixes. That is a release branch, and it should not merge back wholesale.

## Sources

- [DORA, Trunk-based development](https://dora.dev/capabilities/trunk-based-development/). Links better delivery to few branches and daily merges. <!-- check: Have three or fewer active branches -->
- [Trunk Based Development](https://trunkbaseddevelopment.com/). Allows pull requests when the branches are short-lived. <!-- check: as long as those feature branches are short-lived -->
