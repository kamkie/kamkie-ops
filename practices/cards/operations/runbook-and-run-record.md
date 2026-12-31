---
title: Keep the procedure and each execution apart
verdict: keep
authority: recommendation
why: A page that mixes instructions with last month's results misleads the next reader
do: Write the method in a runbook and what happened in a dated run record
checked: 2026-12-31
related: automate-the-whole-procedure-first, mirrored-private-folders, dry-run-by-default
---

## Why it is tempting

Adding notes to the same page is quick, and everything is in one place.

## Bad example

Step 3 says "use server 2 (server 1 was broken in May)". It is now December.

## Good example

`runbooks/restore-snapshot/README.md` has the steps, the expected result and the undo. The run record has the date, the target, the revision and what was seen.

## Better idea

Put "last successful run" at the top of the runbook with a date. It tells the reader more than "last reviewed".

## Reconsider when

The task will happen exactly once. A record alone is enough.

## Sources

- [AWS, Use runbooks to perform procedures](https://docs.aws.amazon.com/wellarchitected/2025-02-25/framework/ops_ready_to_support_use_runbooks.html). Defines a runbook simply and warns about drift. <!-- check: At its simplest, a runbook is a checklist to complete a task -->
- [Diátaxis, How-to guides](https://diataxis.fr/how-to-guides/). Good advice on titles that say exactly what a guide does. <!-- check: Choose titles that say exactly what a how-to guide shows -->
