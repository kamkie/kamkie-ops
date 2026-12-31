---
name: test-first
description: "Use short red, green and refactor cycles for a feature or repair."
---

# Grow behavior one failing test at a time

Read a neighboring test and find its narrowest runnable command. Choose the public behavior that would make the next increment useful. Name the example with the user's action and visible result.

Write just that example. Run it and inspect why it failed. Make the smallest implementation that satisfies the example while preserving prior cases. Run both. Clean up names, duplication or setup with the checks green. Repeat with a contrasting input that forces a general rule.

Prefer a real collaborator for the contract under test. Where timing or a remote call makes this costly, control the seam and add an integration example for the actual boundary. Return the command, observed failure, final result and what remains outside this test.

## Worked case

For an inclusive export, first return the selected day. Next prove the following day stays out. Try an empty collection, then a date that crosses a month boundary. Each assertion reads the exported rows.

## What could fool you?

A test that only counts calls to a helper can pass while the output is empty. Change the helper implementation and verify the test still catches a missing row. Use a call-count assertion when the number of external writes is itself the contract.
