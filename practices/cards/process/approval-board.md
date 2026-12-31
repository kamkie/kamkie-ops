---
title: Send every change to an approval board
verdict: reject
authority: recommendation
why: People far from the code approve the form, and changes pile up while they wait
do: Review each change close to the code and let automation block known dangers
checked: 2026-12-31
related: small-reviewable-changes, deploy-freeze
---

## Why it is tempting

After an incident, one more signature is the easiest promise to make.

## Bad example

Changes wait for Thursday. Eleven go out together. One breaks login, and it takes the afternoon to find which.

## Good example

A teammate reviews each change the same day. A check refuses a database change with no tested way back. Everything is recorded in the pull request.

## Better idea

Write down what the board actually caught in the last year. Turn each catch into a check or a review question, then compare results after a month without the meeting.

## Reconsider when

A law or a contract requires a separate approver. Meet it with a reviewer in the pull request where the rule allows.

## Sources

- [DORA, Streamlining change approval](https://dora.dev/capabilities/streamlining-change-approval/). Found slower delivery and no evidence of fewer failures. <!-- check: no evidence was found to support the hypothesis -->
