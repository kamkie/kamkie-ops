---
title: Copy production data into the test environment
verdict: reject
authority: recommendation
why: Private data moves to the place with the weakest protection
do: Generate small data with the awkward shapes you found in production
checked: 2026-12-31
related: sanitized-private-case, property-based-tests
---

## Why it is tempting

Nothing is as realistic as real data.

## Bad example

A copy is restored for testing. The test system still sends email, and 2,000 people receive "Booking cancelled".

## Good example

A generator creates names with accents, a booking across a clock change and one member with 4,000 reservations. A query on production supplied the shapes and no rows.

## Better idea

When production breaks something your data missed, add that shape to the generator. After a year it will be better than any copy.

## Reconsider when

You are rehearsing a migration or restore and need the full size. Do it inside production's own protection, with sending switched off, then delete it.

## Sources

- [Simple Demographics Often Identify People Uniquely](https://dataprivacylab.org/projects/identifiability/). Shows why removing names from a copy is not enough. <!-- check: likely made them unique based only on -->
