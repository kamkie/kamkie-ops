---
name: benchmark-checklist
description: Check a speed measurement before reporting or acting on it. Use when comparing two versions, claiming a speedup or regression, or choosing a library or setting for performance. Do not use for a long series of improvements (hillclimb), though that work should start with this check.
---

# Check a speed claim

Write the sentence you hope to report, including the amount of work and what is being timed. "Exporting 60,000 entries takes less time" can be tested. "Exports are faster" cannot.

## Before measuring

1. **Same work.** Both versions get the same input and must produce the same correct answer. Count the units completed and the errors.
2. **Fair setup.** Use the settings, build and cache state people will really have. Tuning only one side compares settings.
3. **Useful size.** Choose data like the case someone complained about. Measure the whole action they wait for as well as the part you changed.

## Measure

Copy [the example comparison](../../examples/improve/bench/comparison.json) and run:

```sh
node tools/improve/bench.mjs path/to/comparison.json
```

Each command prints one JSON line last, with `work`, `errors`, `result` and optionally `ms`. The tool warms up once, alternates the two versions and rejects the comparison as soon as a run is wrong or incomplete.

Choose `"measure": "process"` when people wait for the whole command. Choose `"ms"` to time the part inside it, and say so in the claim.

## Before believing it

- **What limits it?** Profile a separate run. Name the slow part, or say it is unknown.
- **Is it possible?** Speeding up a step that takes 10% of the time can save at most 10% of the time. A larger gain means something else changed.
- **Does it hold?** Look at the ranges. Close other heavy programs and repeat if they are wide.
- **Does it matter?** Compare the gain with the full wait. A clear 2 ms gain in a ten-second export can still be a poor trade for harder code.

Report the verdict, both medians and ranges, the number of runs, the machine and the limiter. "No measurable difference" is a result. For a quick estimate, one correct run is enough when you call it an estimate.
