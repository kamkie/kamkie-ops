---
name: compare-prototypes
description: "Build alternative prototypes around one disputed behavior and recommend an approach."
---

# Settle a design choice with two small trials

Identify the decision, current baseline and observable result that would change the recommendation. Pick two alternatives with different mechanisms. Give both the same input, target device, time allowance and failure path.

Build each in a separate disposable location appropriate to the project. Reuse its fixtures and rendering path when fidelity matters. Label simulated boundaries. Run the same tasks in alternating order and keep a side-by-side account of outcomes, cost, recovery and unknowns.

Choose the approach that protects the critical behavior. Explain where the losing option wins. Transfer the decision and a regression example to the feature owner. Inventory the disposable artifacts and retire owned experiments after preserving the requested comparison.

## Worked case

Compare disabling the picker during a load with letting the latest selection win. Delay the first response and choose again by keyboard. Disabling prevents a race but loses the second choice. Keeping the picker active wins when people need to correct a selection.

## What could fool you?

A synchronous mock makes both designs look identical. Repeat with a delayed success and failure. Revisit disabling for a non-repeatable purchase where duplicate submission matters more than selection speed.
