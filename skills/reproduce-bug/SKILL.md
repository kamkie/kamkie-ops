---
name: reproduce-bug
description: "Isolate a reported defect and give the next person a reliable replay."
---

# Turn a symptom into a failing example

Read the project's startup and test instructions. Record the affected revision, build, flags, locale, data shape and sequence of actions. Find a known working comparison if available. State the expected observation from a contract or existing behavior.

Replay with a clean fixture, then vary one thing per attempt. Shrink the input while keeping the same failure signature. For intermittent failures, record the number of attempts and control the order of callbacks or the clock. Trace intermediate values until a boundary first diverges.

Deliver the exact command or actions, fixture, expected and actual output, nearby passing case and first divergence. If the symptom remains elusive, separate failed attempts from untested conditions and propose the next discriminating probe.

## Worked case

A two-folder switch sometimes shows stale contents. Hold request A, complete B, then release A. The label stays B while the list shows A. Complete A first as a control. Compare the selected ID with each response's originating request.

## What could fool you?

A fixed sleep may hide a timing bug on another machine. Replace the delay with explicit completion signals. If the response itself contains A for request B, move the probe upstream.
