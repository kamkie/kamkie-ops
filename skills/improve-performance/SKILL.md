---
name: improve-performance
description: "Find and improve the limiting step while checking output and resource trade-offs."
---

# Speed up a measured path

Choose a user-visible metric, representative input sizes, correctness oracle and target. Record versions, hardware, concurrency and cache state. Run the existing path enough times to see its spread and separate first-use from repeated work.

Profile one representative run. Estimate the most time a change could save at the suspected step. Make one change and alternate original and candidate under matched conditions. Keep sample count, distribution, errors, memory and output comparison. Inspect a tiny input and a worst supported input.

Report the before/after range and trade-offs, recommend keeping or reverting the change, and identify where evidence ends. If differences are within ordinary variation, improve measurement or choose a more consequential path.

## Worked case

Grouping rows takes 400 ms of a 500 ms export. Replace repeated scans with a map. Compare exported bytes, duplicate keys, ordering, peak memory and first export time. Run both small and large files.

## What could fool you?

A warm index makes the second run win every pair. Swap the order and recreate state. Revisit the map if peak memory leads to failed exports on smaller devices.
