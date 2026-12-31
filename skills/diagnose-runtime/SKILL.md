---
name: diagnose-runtime
description: "Use a live sample or captured trace to isolate a runtime symptom."
---

# Locate a slow or stuck operation

Define the exact interval, workload, build, symptom and expected completion. Choose a comparable healthy interval. Correlate by operation and instance so retries and restarts remain visible.

For **live observation**, start with existing counters, logs and project diagnostics. Capture a bounded sample around one reproduction and record instrumentation overhead. Restore temporary instrumentation. For a **saved trace**, check time units, dropped events, symbol mapping and whether the recording spans the symptom.

Align the user action, queue, execution, I/O and render on one timeline. Separate time waiting from CPU samples. For growing memory compare retained objects after equivalent idle cycles. State a prediction, vary one factor and repeat. Return the first abnormal interval, strongest competing explanation and next probe.

## Worked case

An export takes nine seconds. A profile shows sorting in most CPU samples, yet CPU ran for 80 ms. The queue spans eight seconds. Replaying with an empty queue removes most delay. Compare scheduling and worker availability next.

## What could fool you?

A hot stack can cover a tiny fraction of elapsed time. Reconsider the CPU diagnosis if the trace omits the wait or if only the instrumented build stalls.
