---
title: It took 1.9 seconds instead of 2.3, so it is faster
verdict: reject
authority: recommendation
why: One run measures the machine's mood as much as the change
do: Alternate old and new several times and report the spread
checked: 2026-12-31
related: trust-the-feeling-of-speed, average-latency
---

## Why it is tempting

The number moved in the right direction, and it took a second to get.

## Bad example

The old version ran first with a cold disk cache. The new one ran second with a warm one. The change made no difference.

## Good example

Both versions export the same 10,000 entries ten times each, in alternating order. The slowest new run is faster than the fastest old one, and both exports contain 10,000 entries.

## Better idea

Count the finished work as well as the time. The fastest export is the one that skips half the entries.

## Reconsider when

The difference is so large that no noise could explain it, such as 40 minutes against 2. Still check the output.

## Sources

- [hyperfine](https://github.com/sharkdp/hyperfine). A command-line tool with warm-up runs and outlier warnings. <!-- check: Statistical outlier detection to detect interference from other programs -->
