---
title: Mirror private notes in a second folder tree
verdict: reject
authority: owner
why: Two places for one task means neither is complete
do: Keep an app's private notes beside the app, and work across apps in one shared run folder
checked: 2026-12-31
basis: docs/options/state.md and .gitignore
related: copy-secrets-into-worktrees, runbook-and-run-record
---

## Why it is tempting

A separate tree keeps private files away from public ones and looks tidy.

## Bad example

Notes about the export are in `local/apps/day-log/` and also in `apps/day-log/_private/`. A new session finds one and repeats yesterday's test.

## Good example

[App context](../../../docs/options/state.md) is in `apps/day-log/_private/context.md` and each run in `apps/day-log/_private/runs/<id>/`. A task across two apps lives in `_private/runs/<id>/`. The `local/` folder holds machine settings and scratch only.

## Better idea

Ask one question of any layout: starting from the app, how many places must I look? The answer should be one.

## Reconsider when

Private material must be stored under different access rules. Then use a separate private repository.

## Sources

- [git worktree](https://git-scm.com/docs/git-worktree). Defines the one main worktree that every linked one belongs to. It does not say where notes should live. <!-- check: A repository has one main worktree -->
