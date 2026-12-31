---
name: refactor-module
description: "Restructure a module while preserving public behavior and consumer compatibility."
---

# Move a rule behind a smaller interface

Find two callers repeating a rule. Sketch their preferred calls with real values and list hidden dependencies such as clocks, caches and ordering. Characterize observable behavior, errors and side effects with representative cases.

Choose between **extracting a rule** used by several callers and **inlining an indirection** that forces callers to coordinate internal steps. Put the new interface beside the old path. Move one consumer first and compare old and new results on the same fixtures. For side effects compare captured intended operations in isolation.

Migrate remaining consumers, search generated and external entry points, and retire the old path when its support window permits. Return an example call, before/after responsibility split, comparison evidence and reversal point.

## Worked case

Two screens parse dates differently. Introduce a range object with a contains operation. Keep display formatting in each screen. Compare month-end, invalid input and empty cases. If the screens intentionally differ on an open end, expose the policy explicitly.

## What could fool you?

Fewer files can still leave more rules in every caller. Revisit the boundary when adding a third consumer needs the same conversion code again.
