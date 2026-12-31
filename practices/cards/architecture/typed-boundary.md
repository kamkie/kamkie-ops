---
title: Turn input into a trusted value once, at the edge
verdict: keep
authority: recommendation
why: Repeated checks drift apart, and one is always missing
do: Convert raw input into a type that cannot hold an invalid value
checked: 2026-12-31
related: tolerant-reader-without-limit, inclusive-end-dates
---

## Why it is tempting

A quick check before each use is easy, and it is right next to the code that needs it.

## Bad example

Five functions check that the end date is after the start. The sixth, added later, does not. It exports a negative range.

## Good example

`DateRange.parse(input)` returns a range or an error. Every other function takes a `DateRange`, so the sixth one cannot receive a bad range.

## Better idea

Keep the original text beside the error. "Line 14: 02/03" helps the person fix it, and "invalid date" does not.

## Reconsider when

The script runs once and is then deleted.

## Sources

- [Parse, don't validate](https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/). Shows the idea with types, and names the scattered-checks problem. <!-- check: Shotgun parsing is a programming antipattern -->
