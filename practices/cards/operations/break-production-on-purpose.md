---
title: Inject failures into production
verdict: defer
authority: recommendation
why: You learn little from breaking something you already know is weak
do: Stop one part in a test copy and see whether anyone would notice
checked: 2026-12-31
related: untested-rollback, untested-backup
---

## Why it is tempting

It is famous, exciting and shows confidence.

## Bad example

A team stops a random server in production. Bookings fail, as everyone expected. They had one server.

## Good example

In a test copy, someone stops the payment service. The page waits forever. The team adds a time limit and a message, then tries again.

## Better idea

Write down what you expect before you break anything. A surprise is the result you came for.

## Reconsider when

Known weaknesses are fixed, you can limit who is affected and stop within a minute, and the test copy no longer surprises you.

## Sources

- [Principles of Chaos Engineering](https://principlesofchaos.org/). Starts with normal behavior and an expectation, not with breaking things. <!-- check: Start by defining -->
