---
title: Run git clean -fdx to get a fresh start
verdict: reject
authority: recommendation
why: The x also deletes ignored files, including settings and notes
do: Preview first, or use a new worktree when you need a clean copy
checked: 2026-12-31
related: remove-worktree-with-evidence, ignored-folder-as-vault
---

## Why it is tempting

It cures strange build problems, and it is one command.

## Bad example

`git clean -fdx` repairs the build. It also deletes `.env`, two weeks of run notes and a local database.

## Good example

`git clean -ndx` lists what would go. The list includes `local/`, so the contributor removes only `dist/` and `node_modules/`.

## Better idea

For a real clean-build test, make a temporary worktree or clone. It is a better test, because it proves that a new contributor could build it.

## Reconsider when

The checkout is disposable, such as one on a CI machine.

## Sources

- [git clean](https://git-scm.com/docs/git-clean). Documents the option and the dry run. <!-- check: if the -x option is specified, ignored files are also removed -->
