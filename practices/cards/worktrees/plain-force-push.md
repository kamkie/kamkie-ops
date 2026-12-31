---
title: Force-push after a rebase
verdict: adapt
authority: recommendation
why: It replaces whatever is there, including a commit you have never seen
do: Name the commit you expect to replace
checked: 2026-12-31
related: stash-as-parking, long-lived-branches
---

## Why it is tempting

The rebase is fine locally, and a normal push is refused.

## Bad example

A colleague pushed a fix to your branch at noon. At 12:10 you run `git push --force`. Their fix disappears without a message.

## Good example

```sh
git push --force-with-lease=fix-export:4b1d2e9 origin fix-export
```

The push is refused because the branch moved. You fetch, read the new commit and rebase onto it.

## Better idea

The short form without a commit trusts your last fetch. Editors and agents fetch in the background, so the full form is the one that protects you.

## Reconsider when

The branch is yours alone and nobody can push to it. The longer command still costs nothing.

## Sources

- [git push](https://git-scm.com/docs/git-push). Explains the option and the background-fetch problem. <!-- check: this is trivially defeated if some background process is updating refs in the background -->
