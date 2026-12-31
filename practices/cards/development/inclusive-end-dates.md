---
title: Store the last moment of a period as its end
verdict: reject
authority: recommendation
why: There is always a gap after 23:59:59
do: Store the start and the first moment after the period, and compare with less-than
checked: 2026-12-31
related: one-example-end-to-end, typed-boundary
---

## Why it is tempting

People say "1 to 31 January", so 31 January looks like the right value to store.

## Bad example

```sql
WHERE created_at BETWEEN '2027-01-01' AND '2027-01-31'
```

An entry from 31 January at 09:00 is missing, because the end means midnight at the start of that day.

## Good example

```sql
WHERE created_at >= '2027-01-01' AND created_at < '2027-02-01'
```

The screen still says "1 to 31 January". The conversion happens once, where the user picks the dates.

## Better idea

Test three entries: the last minute of the period, the first minute after it, and the day the clocks change. Neighbouring periods should share every entry exactly once.

## Reconsider when

You exchange data with a format that defines inclusive ends. Convert at that boundary and keep one convention inside.

## Sources

- [Why numbering should start at zero](https://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD831.html). Dijkstra compares four ways to write a range and picks this one. <!-- check: We conclude that convention a) is to be preferred -->
