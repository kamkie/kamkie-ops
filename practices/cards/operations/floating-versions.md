---
title: Deploy the image tagged latest
verdict: reject
authority: recommendation
why: Two servers with the same configuration can run different code
do: Deploy the exact digest you tested
checked: 2026-12-31
related: unpinned-ci-action, update-on-release-day
---

## Why it is tempting

You always get the newest version, and there is nothing to update.

## Bad example

One server restarts at night and pulls a newer `latest`. Half of the visitors see a different price. "Which version is running?" has two answers.

## Good example

The deployment names `harbor@sha256:9f2c...`, the same digest the tests used. Going back means naming the previous one.

## Better idea

Keep a readable tag beside the digest for people. Let a bot propose the next digest as a pull request, so that updates do not stop.

## Reconsider when

It is a demo on your own machine.

## Sources

- [Kubernetes, Images](https://kubernetes.io/docs/concepts/containers/images/). Explains why tags move and digests do not. <!-- check: Tags can be moved to point to different images -->
