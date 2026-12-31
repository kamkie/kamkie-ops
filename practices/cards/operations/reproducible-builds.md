---
title: Make every build identical byte for byte
verdict: defer
authority: recommendation
why: It gives strong proof and takes patient work on timestamps, paths and tools
do: Record the source revision and digest, and build once for all environments
checked: 2026-12-31
related: floating-versions, unpinned-ci-action
---

## Why it is tempting

Anyone could verify that the published file really came from the source.

## Bad example

A team spends a month removing timestamps from an internal tool with four users.

## Good example

Day Log is built once. The same file goes to test and then to users, and its digest and source revision are in the release notes.

## Better idea

Build twice in different folders and compare. The first few differences are often easy to fix, and they teach you what your build depends on.

## Reconsider when

People outside your team need to verify your releases, or a compromised build machine is a realistic threat.

## Sources

- [Reproducible Builds](https://reproducible-builds.org/). Explains the goal and collects tools for finding differences. <!-- check: independently-verifiable path from source to binary code -->
