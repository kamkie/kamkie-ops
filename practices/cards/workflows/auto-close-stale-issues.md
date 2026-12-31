---
title: A bot that closes quiet issues
verdict: reject
authority: recommendation
why: Silence shows that nobody answered, not that the problem is gone
do: Review old issues in small batches and close each with a reason
checked: 2026-12-31
related: parallel-everything
---

## Why it is tempting

The backlog drops from 400 to 60 overnight, and nobody has to say no.

## Bad example

A visitor reports that Seed Library loses filters on refresh and includes steps. No maintainer replies. After 60 days a bot closes it as inactive. The reporter does not come back.

## Good example

Once a month a maintainer takes the ten oldest issues, tries each on the current version and writes one line: "Still happens on 2.4", "Fixed in 2.1" or "We will not do this, because...".

## Better idea

Let automation gather evidence. A script can list issues with a reproduction and no maintainer reply, which is the opposite of what a stale bot punishes. Closing is reasonable when the maintainer asked a question and got no answer.

## Reconsider when

Abandoned pull requests, not issues, are hiding active ones. A reminder that a person can cancel may help. Watch whether contributors return.

## Sources

- [Understanding the Helpfulness of Stale Bot](https://arxiv.org/abs/2305.18150). In 20 open-source projects the bot helped clear pull requests, and active contributors dropped considerably. <!-- check: considerable decrease in their number of active contributors -->
