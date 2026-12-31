---
title: Take the parent of the shared Git folder as the main checkout
verdict: adapt
authority: recommendation
why: The guess is right for ordinary clones and wrong for bare or separated ones
do: Use it as a candidate, check it, and accept an explicit setting first
checked: 2026-12-31
related: two-systems-one-clone, copy-secrets-into-worktrees
---

## Why it is tempting

One Git command answers it, and it works on your machine.

## Bad example

The repository was cloned bare. The parent folder is a directory of unrelated projects, and the script writes its notes there.

## Good example

The script checks that the folder is named `.git`, that its parent is a real checkout and that the origin is the expected one. If any check fails, it stops and asks for a path.

## Better idea

Print the chosen path and the reason for it. A wrong guess is harmless when somebody sees it before the first write.

## Reconsider when

You control how every clone is made. Even then, keep the origin check.

## Sources

- [git init, --separate-git-dir](https://git-scm.com/docs/git-init). Shows that the Git folder can live somewhere else. <!-- check: --separate-git-dir -->
- [git worktree](https://git-scm.com/docs/git-worktree). Describes the shared folder that linked worktrees point to. <!-- check: some refs are shared between all worktrees -->
