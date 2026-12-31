---
title: Pass the password as a command argument
verdict: reject
authority: recommendation
why: It lands in shell history, process lists and build logs
do: Let the program read it from a secret store, a protected file or standard input
checked: 2026-12-31
related: long-lived-cloud-key, raw-logs-in-reports
---

## Why it is tempting

It works immediately, and every tutorial shows it.

## Bad example

`deploy --password hunter2` fails. The CI log prints the full command, and the log is public.

## Good example

`deploy --password-stdin` receives the value from the credential store. The log shows only the command name.

## Better idea

Environment variables are better than arguments and still leak through crash reports and child processes. Prefer a short-lived value, so that a leak expires by itself.

## Reconsider when

The tool accepts nothing else. Create a key for this one run with the smallest access, then revoke it.

## Sources

- [OWASP, Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html). Compares ways to deliver a secret and their exposure. <!-- check: environment variables risk exposure through process listing -->
