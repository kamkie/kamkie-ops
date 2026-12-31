---
title: Clean up the file while fixing the bug
verdict: reject
authority: recommendation
why: The one line that changes behavior hides among 300 that do not
do: Put the cleanup in its own commit or pull request
checked: 2026-12-31
related: small-reviewable-changes, line-endings-per-machine
---

## Why it is tempting

You are already in the file and the tests are open. A separate change means another review.

## Bad example

A pull request reformats `export.js` and changes `<` to `<=` in one place. The reviewer sees 312 changed lines and approves the formatting.

## Good example

Commit one runs the formatter and nothing else. Commit two changes one comparison and adds the 31 January case. The reviewer spends their time on the second.

## Better idea

List pure formatting commits in `.git-blame-ignore-revs` and set `blame.ignoreRevsFile` to it. History then points at the person who chose the logic.

## Reconsider when

The cleanup is a few lines and the fix is unreadable without it. Say so in the description.

## Sources

- [Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html). Recommends separating refactoring from features and fixes. <!-- check: It's usually best to do refactorings in a separate CL -->
- [git blame](https://git-scm.com/docs/git-blame). Documents the file of revisions to skip. <!-- check: Ignore revisions listed in -->
