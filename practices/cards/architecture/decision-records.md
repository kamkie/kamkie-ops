---
title: Write a decision record for every choice
verdict: adapt
authority: recommendation
why: The few decisions that matter disappear among routine ones
do: Record choices that are costly to reverse, with the option you turned down
checked: 2026-12-31
related: generated-catalog-platform, design-document-for-substantial-change
---

## Why it is tempting

A complete history sounds valuable, and a template makes it easy.

## Bad example

Record 47 is "Use Prettier". Record 48 is "Store times in UTC". A new contributor stops reading at record 9.

## Good example

"We keep reservations in the main database. We turned down a queue, because two people reserving the last packet must see one answer immediately. Revisit if reservations pass 50 per second."

## Better idea

Include the condition that would change your mind. A record that says when it expires is worth more than one that says who approved it.

## Reconsider when

An auditor or a regulated customer needs the complete trail. Keep it, and mark the five records a newcomer should read.

## Sources

- [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions). The original proposal, including the short format. <!-- check: The whole document should be one or two pages long -->
