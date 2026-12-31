---
title: Install every update the day it appears
verdict: adapt
authority: recommendation
why: A brand-new release has been checked by almost nobody
do: Wait a few days for routine updates and take security fixes straight away
checked: 2026-12-31
related: tiny-dependency-for-everything, floating-versions
---

## Why it is tempting

Staying current avoids painful jumps later, and automation makes it free.

## Bad example

A bot opens and merges a patch release 20 minutes after it is published. The package was hijacked. It is withdrawn by evening, after the build machine has already run its install script.

## Good example

Routine updates wait seven days. A security fix skips the wait, and a person reads what changed first.

## Better idea

Pair the wait with a frozen install in CI, using `npm ci` or the equivalent. A delay is pointless if the build can pick up a newer version on its own.

## Reconsider when

You maintain the package yourself, or the release fixes something attackers are using today.

## Sources

- [Renovate, Minimum Release Age](https://docs.renovatebot.com/key-concepts/minimum-release-age/). Explains the waiting period and what it catches. <!-- check: dependency cooldown -->
- [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci). Stops when the lockfile and the manifest disagree. <!-- check: will exit with an error, instead of updating the package lock -->
