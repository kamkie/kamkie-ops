---
title: Publish a real case with the names removed
verdict: reject
authority: owner
why: Dates, roles and an unusual event still point to the person
do: Write a new small case that triggers the same behavior
checked: 2026-12-31
basis: PRIVACY.md, What to keep out
related: production-data-in-tests, raw-logs-in-reports
---

## Why it is tempting

The real case is already interesting, and replacing names takes a minute.

## Bad example

"A customer in a small coastal town lost 14 bookings on the day of the storm." Everyone in the town knows who that is.

## Good example

"Two bookings share berth B. The second starts when the first ends." It fails in the same way, and it is shorter.

## Better idea

Start from the rule that broke and not from the story. If the invented case does not fail, you have not understood the bug yet.

## Reconsider when

The person or organisation has agreed to the exact text in writing.

## Sources

- [Simple Demographics Often Identify People Uniquely](https://dataprivacylab.org/projects/identifiability/). Postcode, gender and birth date probably identified 87% of the US population. <!-- check: likely made them unique based only on -->
