---
title: Generate test inputs instead of choosing them
verdict: adapt
authority: recommendation
why: Generators find odd inputs, and a vague property proves nothing
do: Use them for round trips, ordering and money, beside a few named examples
checked: 2026-12-31
related: prove-the-check-can-fail, formal-model
---

## Why it is tempting

Hundreds of cases from a few lines, including ones nobody would think of.

## Bad example

The property says "export never throws". It passes 1,000 cases while returning an empty file every time.

## Good example

The property says "import(export(entries)) gives back the same entries". It fails, and the tool reduces the case to a single entry whose title ends with a backslash.

## Better idea

Save every reduced failure as an ordinary named test. The next reader then sees the backslash case without knowing the tool.

## Reconsider when

You cannot state a rule without repeating the implementation. Use examples there.

## Sources

- [fast-check, Introduction](https://fast-check.dev/docs/introduction/). Explains generated cases and shrinking for JavaScript. <!-- check: shrinks failures down to the smallest inputs -->
