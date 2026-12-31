---
title: Alert on everything that looks unusual
verdict: reject
authority: recommendation
why: People learn to ignore the phone
do: Wake someone only when users are affected and there is something to do
checked: 2026-12-31
related: average-latency, service-level-targets
---

## Why it is tempting

More alerts feel like more safety, and each one has a story behind it.

## Bad example

"CPU above 80%" rings 30 times a week and never matters. The 31st message is "bookings failing", and it is read in the morning.

## Good example

One alert says "Fewer than 95% of booking attempts succeed", with a link to the runbook. Processor use is on a chart for the person who investigates.

## Better idea

Look back once a month. For each alert, what did someone do? If the answer is "nothing", delete it.

## Reconsider when

A cause reliably predicts harm early enough to act, such as a disk that will be full tomorrow. Make it a task for working hours.

## Sources

- [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/). Separates symptoms from causes and gives questions for each alert. <!-- check: Every page should be actionable -->
