---
title: Change a shared format in three steps
verdict: keep
authority: recommendation
why: Old and new versions run side by side during every release
do: Add the new form, move everyone over, then remove the old one
checked: 2026-12-31
related: version-number-as-proof, contract-tests, rewrite-from-scratch
---

## Why it is tempting

Renaming a field in one commit is cleaner, and all the tests pass together.

## Bad example

A release renames `day` to `date` in the export. Phones update over two weeks. Until then older apps open new files and show no dates.

## Good example

Release one writes both fields. Release two reads `date` and falls back to `day`. When no supported version needs `day`, release three removes it.

## Better idea

Decide in step one how you will know step three is safe. Without that signal, most teams keep both fields forever.

## Reconsider when

Every reader and writer is released as one unit and no stored data uses the old form.

## Sources

- [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html). Names the three phases and shows a code example. <!-- check: expand, migrate, and contract -->
