---
name: retire-feature
description: "Plan or carry out retirement of a service, endpoint, flag or obsolete workflow."
---

# Retire a feature with its consumers accounted for

Identify the owner, replacement, support promise, retained data and requested endpoint. Inventory imports, routes, scheduled jobs, saved links, documentation, alerts and external clients. Compare runtime observations with the longest plausible use interval and telemetry gaps.

Move consumers to the replacement. Exercise the same representative input before and after. During a reversible disablement, watch fallback use and failure signals. Define who can restore service, how, and which state must remain readable.

At the agreed retirement point reconcile remaining consumers, remove obsolete references in scope and update ownership records. Confirm the replacement still works and the retired path responds as intended. Return the evidence window, remaining obligations and last reversible step.

## Worked case

A monthly export job uses the old endpoint. Seven quiet days cover no scheduled run. Migrate the job, replay month-end and observe the next scheduled completion before retiring the route. Keep archived reports readable.

## What could fool you?

An empty dashboard can mean instrumentation disappeared. Check a known request reaches the dashboard. Extend observation if another low-frequency consumer emerges.
