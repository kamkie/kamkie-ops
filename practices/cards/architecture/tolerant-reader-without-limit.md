---
title: Accept any input and guess what it meant
verdict: reject
authority: recommendation
why: Guesses become an unwritten format that you must support forever
do: Accept what the format allows and explain what is wrong with the rest
checked: 2026-12-31
related: typed-boundary, swallow-the-error
---

## Why it is tempting

Being generous keeps partners happy today, and there is a famous principle behind it.

## Bad example

The import accepts `31/1`, `Jan 31` and `1/31`. Then `02/03` arrives. Half of the entries land in the wrong month, and nobody can say which half.

## Good example

The import accepts `2027-01-31`. For `02/03` it stops and says "Line 14: write the date as YYYY-MM-DD, for example 2027-03-02."

## Better idea

Ignoring an extra field you do not know is fine. Guessing the meaning of one you use is not.

## Reconsider when

You read old files that nobody can correct. Convert them once with a separate tool that lists every guess.

## Sources

- [RFC 9413, Maintaining Robust Protocols](https://www.rfc-editor.org/rfc/rfc9413.html). Revisits "be liberal in what you accept" and describes how tolerance hides faults. <!-- check: Tolerating unexpected input -->
