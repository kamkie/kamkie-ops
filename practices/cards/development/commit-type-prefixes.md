---
title: Require commit type prefixes such as feat and fix
verdict: adapt
authority: recommendation
why: The prefix sorts changes for a tool and tells a person little about them
do: Use prefixes only where a release tool reads them, and always write the reason
checked: 2026-12-31
related: small-reviewable-changes
---

## Why it is tempting

A strict format is easy to check automatically and looks professional.

## Bad example

`fix: update export` passes the check. A year later nobody knows what was broken.

## Good example

"Keep the last day of a range in exports. The end date was compared as midnight, so entries later that day were dropped." The first line works on its own and the second explains why.

## Better idea

Check for substance during review. Does the message say what was wrong before? No pattern can test that.

## Reconsider when

Release notes or version numbers are generated from commits. Then the prefix is an interface, so validate it, ideally on the final squash message.

## Sources

- [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). Contributors need not know the format when a maintainer writes the squash message. <!-- check: lead maintainers can clean up the commit messages as they're merged -->
- [Linux, Submitting patches](https://docs.kernel.org/process/submitting-patches.html). Asks authors to describe the problem behind the patch. <!-- check: there must be an underlying problem that motivated you to do this work -->
