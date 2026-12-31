---
title: A full planning pack for every change
verdict: reject
authority: owner
why: A small fix gets buried under documents that repeat what the failing test already says
do: Match the paperwork to what could go wrong and who has to act on it
checked: 2026-12-31
basis: docs/INTENT.md, non-goals
related: one-example-end-to-end, time-boxed-bet
---

## Why it is tempting

One template for everything feels fair and predictable. Nobody has to argue that their change is small.

## Bad example

Day Log shows "1 entries". The fix is one line, and the contributor writes a brief, a specification, a plan and a rollout note. The reviewer skims all four and misses that zero entries now reads "0 entry".

## Good example

The pull request shows the failing cases for 0, 1 and 2 entries, then the fix. A later change to the export format gets a written plan, because old readers have to survive it.

## Better idea

Ask three questions before writing a plan. Can it lose data? Does another team have to act? Is it hard to undo? With three "no" answers, a failing example and a patch are enough. Each "yes" earns one section, not a whole pack.

## Reconsider when

Small changes repeatedly cause incidents that a specific missing document would have prevented. Add that document only.

## Sources

- [Shape Up, Set Boundaries](https://basecamp.com/shapeup/1.2-chapter-03). Decide how much time an idea deserves before designing it. <!-- check: Appetites start with a number and end with a design -->
- [Rust RFC process](https://github.com/rust-lang/rfcs). A large project reserves design documents for substantial changes and lists what is exempt. <!-- check: Some changes do not require an RFC -->
