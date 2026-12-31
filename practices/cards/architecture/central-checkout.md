---
title: Run every project from one central checkout
verdict: reject
authority: owner
why: A project that needs the central copy cannot be fixed on its own
do: Keep build, tests and release rules in each project and link to shared guides
checked: 2026-12-31
basis: docs/INTENT.md, non-goals
related: generated-catalog-platform, global-install-as-prerequisite
---

## Why it is tempting

One place to update commands, and every project behaves the same.

## Bad example

A contributor clones Day Log alone. `npm test` calls a script in a repository they cannot see.

## Good example

Day Log runs its tests from its own checkout. Its instructions mention the shared export guide, and say what to do if that repository is missing.

## Better idea

Test it the blunt way. Clone the project alone on a clean machine and follow its README to a passing test.

## Reconsider when

The projects always change and release together. Then they are one project and can share one repository.

## Sources

- [Twelve-Factor App, Config](https://12factor.net/config). A related test of separation: could the code be public today without leaking anything? <!-- check: the codebase could be made open source at any moment -->
