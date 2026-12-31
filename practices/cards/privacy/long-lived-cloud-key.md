---
title: Keep a permanent cloud key in the CI settings
verdict: reject
authority: recommendation
why: One leak gives access until somebody notices
do: Let each job request a key that expires in minutes
checked: 2026-12-31
related: secret-in-command-line, unpinned-ci-action
---

## Why it is tempting

Paste once, and it works for years.

## Bad example

The key was created by someone who left in 2024. It can delete databases, and nobody dares to remove it.

## Good example

The deployment job proves which repository and branch it runs for and receives a 15-minute key that can only update one service.

## Better idea

Restrict the trust to one repository and one branch or environment. A short-lived key that any branch can request is still a wide open door.

## Reconsider when

The provider cannot issue temporary keys. Use the smallest access, a calendar date for replacement and an owner.

## Sources

- [GitHub, OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect). Explains how a job gets a short-lived token. <!-- check: You won't need to duplicate your cloud credentials as long-lived GitHub secrets -->
