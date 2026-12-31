---
title: Stash the changes and switch tasks
verdict: reject
authority: recommendation
why: All worktrees share one stash list, so another session can take yours
do: Commit to your own branch, or use a worktree for the second task
checked: 2026-12-31
related: one-worktree-per-agent, plain-force-push
---

## Why it is tempting

It is instant and leaves no messy commit behind.

## Bad example

An agent stashes its work. A second agent in another worktree runs `git stash pop` and gets the first one's changes.

## Good example

`git commit -am "WIP: export range"` on the task branch. The commit has a name and an owner, and the next step can reshape it.

## Better idea

If you find an unknown stash, look at it with `git stash show -p` and ask who owns it. It may be the only copy.

## Reconsider when

You work alone in one checkout and will restore it within minutes.

## Sources

- [git stash](https://git-scm.com/docs/git-stash). Shows that stashes are stored in one reference. <!-- check: The latest stash you created is stored in refs/stash -->
- [git worktree](https://git-scm.com/docs/git-worktree). Says that such references are shared by all worktrees. <!-- check: all refs starting with refs/ are shared -->
