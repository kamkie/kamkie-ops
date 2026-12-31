---
title: Remove a worktree as soon as its branch is merged
verdict: adapt
authority: recommendation
why: Git protects changed files and silently deletes ignored ones
do: List the ignored files first, move what matters, then remove it
checked: 2026-12-31
related: clean-to-reset, mirrored-private-folders
---

## Why it is tempting

`git worktree remove` refuses if there is unsaved work, so it feels safe.

## Bad example

The test results were in an ignored `local/` folder. The command succeeds without a word, and the results are gone.

## Good example

`git status --short --ignored` shows `!! local/`. The results move to the primary checkout, and then the worktree is removed with Git's own command.

## Better idea

Write evidence to the primary checkout from the start. Then removing a worktree never needs a decision.

## Reconsider when

The worktree was made by a script that never writes ignored files.

## Sources

- [Claude Code, Worktrees](https://code.claude.com/docs/en/worktrees). Confirms the same trap in one tool's cleanup. <!-- check: Copy out files you need before exiting -->
- [git worktree](https://git-scm.com/docs/git-worktree). Documents removal and how leftovers are pruned. <!-- check: to clean up any stale administrative files -->
