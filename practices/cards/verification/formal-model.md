---
title: Write a formal model of the design
verdict: defer
authority: recommendation
why: It finds impossible-looking orderings, and it takes real practice to learn
do: Start with a table of who can do what, in which order, and test the worst row
checked: 2026-12-31
related: property-based-tests, exactly-once-delivery
---

## Why it is tempting

A tool that explores every ordering sounds like the end of concurrency bugs.

## Bad example

A team spends three weeks modelling a contact form with one writer and no shared state.

## Good example

Harbor holds a berth while payment is pending. A one-page model shows that a hold can expire between the payment and its confirmation. The team adds a rule before writing the code.

## Better idea

The table often finds the bug alone. List each step, then ask what happens if the process stops right after it.

## Reconsider when

Several independent processes share state, mistakes cost money or data, and testing has already missed one ordering bug.

## Sources

- [Learn TLA+, Conceptual Overview](https://learntla.com/intro/conceptual-overview.html). Shows why ordering bugs hide from tests, with a small example. <!-- check: only in very particular orderings of events that we have a bug -->
