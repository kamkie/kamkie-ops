---
name: merge-queue
description: "Order competing or stacked changes and integrate the verified prefix when requested."
---

# Recheck a queue after each integration

List each change's target, head, prerequisite changes, overlap, checks, reviews and owner. Build the order from dependencies. Identify the first eligible item and what blocks the rest. For readiness alone, return the order and live evidence.

For requested integration, prefer the project's merge queue. Otherwise refresh the target and candidate immediately before the project's guarded merge. Confirm the landed result on the fetched target, accounting for squash or rebase. Recompute the remaining comparisons, retarget dependencies as appropriate and inspect checks, discussions and conflicts again.

Track blocked descendants separately from independent items. Return landed revisions, next eligible change and a reason for every remaining hold. Refresh the list on external movement.

## Worked case

A introduces an optional field, B writes it and C updates unrelated help. If A's review is pending, C can proceed when independent. After A lands, verify B against the actual target and replay an old reader before integrating it.

## What could fool you?

All three branches can be green against yesterday's target. A squash can change B's apparent diff. Rebuild the comparison and reconsider order if shared generated files now overlap.
