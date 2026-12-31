---
title: Start with microservices so it can scale
verdict: reject
authority: recommendation
why: You draw the borders when you know least about them
do: Start with one deployable app with clear modules inside
checked: 2026-12-31
related: boring-technology, exactly-once-delivery
---

## Why it is tempting

Separate services promise independent teams, and splitting later sounds expensive.

## Bad example

Seed Library launches with seven services and two developers. "Reserve a packet" touches four of them. A renamed field needs four releases in the right order.

## Good example

One app has `catalog`, `reservations` and `members` modules that call each other through small public functions. A test fails when one module reaches into another's tables.

## Better idea

Split when a module needs something different, such as its own scaling, security boundary or release rhythm. Name that need in the decision.

## Reconsider when

Separate teams already wait for each other's releases, and the border has stayed still for months.

## Sources

- [Monolith First](https://martinfowler.com/bliki/MonolithFirst.html). Reports a pattern from many projects, and gives the counter-argument too. <!-- check: Almost all the successful microservice stories have started with a monolith -->
