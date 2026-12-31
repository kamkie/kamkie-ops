---
title: Replace Git commands with Jujutsu
verdict: defer
authority: recommendation
why: It removes real annoyances and adds a second tool to every instruction
do: Try it alone in one clone and keep shared instructions in plain Git
checked: 2026-12-31
related: stash-as-parking
---

## Why it is tempting

The working copy is saved as a commit automatically, so stashing and half-finished states mostly disappear.

## Bad example

A runbook is rewritten with `jj` commands. Two contributors and one agent cannot follow it.

## Good example

One person uses it locally for a month. Everyone else sees ordinary branches and pull requests.

## Better idea

Write down which problem it solved each week. If they are all about parked work, small named commits may be enough.

## Reconsider when

Several contributors already use it, and your hooks, agents and worktree scripts have been tested with it.

## Sources

- [Jujutsu, Working copy](https://jj-vcs.github.io/jj/latest/working-copy/). Explains the automatic commit and its version of worktrees. <!-- check: Jujutsu will automatically create commits from the working-copy contents -->
