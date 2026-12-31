---
title: Carry one example from request to release
verdict: keep
authority: owner
why: The same concrete case lets everyone check the same promise
do: Name one example in the request and replay it in the test, the review and after release
checked: 2026-12-31
basis: docs/INTENT.md, goal 3
related: reproduce-before-fixing, prove-the-check-can-fail
---

## Why it is tempting

Each stage has its own habits. The request has a story, the test has generated data and the release check looks at a dashboard. Reusing one case feels repetitive.

## Bad example

The request says "exports lose the last day". The test exports a random week. The release check confirms the job ran. Nobody ever looks at the last day of a range.

## Good example

The request names entries on 30 and 31 January. The test exports those two dates, the reviewer sees both in the output, and after release someone exports the same range and finds 31 January.

## Better idea

Add one neighbouring case that already worked, such as an entry on 1 February that must stay out. The pair catches a fix that simply exports everything.

## Reconsider when

The work has no observable result to show, such as a licence update. Say what you checked instead.

## Sources

- [Specification By Example](https://martinfowler.com/bliki/SpecificationByExample.html). Examples keep the discussion grounded, and still need conversation around them. <!-- check: while keeping the abstractions grounded -->
