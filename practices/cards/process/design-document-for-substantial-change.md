---
title: Discuss a design in writing before building it
verdict: adapt
authority: recommendation
why: It is cheap for a change many people live with and slow for the rest
do: Write one when others must adapt or the choice is hard to reverse
checked: 2026-12-31
related: full-plan-for-every-change, decision-records
---

## Why it is tempting

Writing sounds slower than building something and showing it.

## Bad example

A new export format is announced in a pull request with 1,800 finished lines. The reader's team explains why it cannot work. The code is thrown away.

## Good example

Two pages show one exported file, what the old reader does with it and one rejected option. The reader's team answers in a day.

## Better idea

Send a sample file or a screen with the text. People react to an example more precisely than to a description.

## Reconsider when

Discussions end without a decision. Name who decides and by when.

## Sources

- [Rust RFC process](https://github.com/rust-lang/rfcs). Defines "substantial" and does not require everyone to agree. <!-- check: That does not require consensus amongst all participants -->
