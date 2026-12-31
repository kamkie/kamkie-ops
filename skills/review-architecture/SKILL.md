---
name: review-architecture
description: "Compare architecture alternatives, challenge rejected assumptions and write a decision record."
---

# Review a boundary and record the trade-off

Start from a real caller, the behavior it needs and a costly failure. Draw today's data flow with ownership, lifetime, retries and version boundaries. Check prior decisions for constraints and rejected assumptions.

Sketch the call site for keeping the current design and for two alternatives. Walk the same normal operation, partial failure, upgrade and rollback through each. Compare duplicated rules, deployment coupling and the cost of changing one requirement. Test the assumption most likely to reverse the choice with a small experiment.

Draft a decision with status, context, chosen interface, alternatives, consequences, migration, owner and revisit signal. Trace each earlier rejection to the sentence or check that honors it. Show which parts are proposals.

## Worked case

Two exporters implement date conversion. A shared library requires coordinated upgrades. A versioned API accepts inclusive dates and owns conversion. A compatibility adapter keeps current clients working. Prefer the API when both clients already call it and the server knows the user's zone.

## What could fool you?

“All clients are online” can silently reintroduce a rejected assumption. A supported offline export makes a local library and shared contract fixtures worth comparing again.
