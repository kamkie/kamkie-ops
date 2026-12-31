---
title: Attach the whole log so nothing is missing
verdict: reject
authority: recommendation
why: Logs hold tokens, names and addresses that nobody meant to share
do: Share the few lines that show the problem and say how to get them
checked: 2026-12-31
related: sanitized-private-case, secret-in-command-line
---

## Why it is tempting

It is quick, and the reader can search it themselves.

## Bad example

A 12 MB log goes into a public issue. On line 90,000 there is a session token that is valid for another month.

## Good example

The issue has six lines around the error, with `booking-A` and `user-1` in place of real IDs, and the command that produced them.

## Better idea

Fix it at the source as well. A log that never contains tokens is safe to share, and one that is cleaned afterwards is safe until someone forgets.

## Reconsider when

The receiver is entitled to the data and gets it through a private channel that deletes it later.

## Sources

- [OWASP, Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Lists what should not be written to logs at all. <!-- check: should usually not be recorded directly in the logs -->
