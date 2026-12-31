---
title: The command exited with zero, so it worked
verdict: reject
authority: recommendation
why: Many commands succeed at doing nothing
do: Check the thing the command was supposed to produce
checked: 2026-12-31
related: untested-backup, prove-the-check-can-fail
---

## Why it is tempting

Exit codes are the standard contract, and every CI system understands them.

## Bad example

A nightly export finishes with zero. It could not open its output folder, so it left yesterday's file there. Three days pass before someone notices the date inside.

## Good example

The job checks that the file was written during this run, counts its entries and compares the count with the database. An empty result is accepted only when the database is empty too.

## Better idea

Test three cases: a good run, a run that leaves an old file behind, and a valid empty result. A check that rejects the third one will be switched off within a week.

## Reconsider when

The command's exit code is documented to cover exactly the result you need. A compiler is a fair example.

## Sources

- [GitLab, database outage postmortem](https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/). Backups had been failing unnoticed because the failure messages were rejected. <!-- check: we were never aware of the backups failing, until it was too late -->
