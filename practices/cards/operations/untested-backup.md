---
title: We have backups
verdict: reject
authority: recommendation
why: A backup you have never restored is a hope
do: Restore one on a schedule, look for a known record and note the time it took
checked: 2026-12-31
related: exit-code-means-success, untested-rollback
---

## Why it is tempting

The job is configured, the storage bill is real and the dashboard is green.

## Bad example

Harbor's backup file is written every night. After a disk failure it turns out to be empty, and has been since the last database upgrade.

## Good example

Every month a script restores the latest backup into an empty database and looks for yesterday's last booking. It took 22 minutes, and the runbook says so.

## Better idea

Alert when a good restore has not happened recently. That covers a failing job, a missing job and a missing alert at once.

## Reconsider when

The data can be rebuilt completely from another source, and you have done it.

## Sources

- [GitLab, database outage postmortem](https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/). When backups were needed, the storage bucket was empty. <!-- check: The S3 bucket was empty -->
