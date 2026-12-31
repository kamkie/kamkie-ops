---
title: Remove the leaked key with a new commit
verdict: reject
authority: owner
why: The old commit, clones and cached pages still contain it
do: Revoke or replace the key first, then tidy the history if it is worth it
checked: 2026-12-31
basis: PRIVACY.md, If something private slips through
related: ignored-folder-as-vault, secret-scanner-as-guarantee
---

## Why it is tempting

The file looks clean again, and telling people is embarrassing.

## Bad example

A key is pushed at 10:00 and deleted at 10:05. A scanner copied it at 10:01. The key still works on Friday.

## Good example

The owner replaces the key at 10:06, confirms that the old one is refused and checks its recent use. Then the team decides whether to rewrite history.

## Better idea

Practise once with a harmless key. The slow part is usually finding out where the key is used, and that list can exist before the leak.

## Reconsider when

The exposed value was never real. Say so where it was found, so nobody investigates twice.

## Sources

- [GitHub, Removing sensitive data](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Puts revoking first and lists where copies remain. <!-- check: first revoke or rotate the secret -->
