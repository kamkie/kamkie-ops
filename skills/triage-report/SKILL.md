---
name: triage-report
description: "Distinguish a duplicate, defect, expected result and product gap using reproducible evidence."
---

# Route a report to the right owner

Extract affected version, environment, actual result, expected promise, frequency, impact and workaround. Find related reports by failure signature and affected boundary. Compare the introduction window and check whether an earlier fix shipped to this reporter.

Try the shortest matching example and one similar case with a different cause. Identify the component that first violates its contract. Compare observed impact with the project's severity criteria. For missing evidence, name the smallest probe that would decide ownership.

Return a disposition, evidence, uncertainty, owning team or component, and a draft update. For a duplicate, show the shared cause and carry over any unique environment or acceptance test.

## Worked case

An empty export after switching folders looks like an old date bug. A full-range request still returns zero rows, and its folder ID belongs to the previous selection. Route to selection state and include the late-response replay.

## What could fool you?

A shared error message may wrap multiple failures. Split the report again if the linked fix reaches the affected build and the same input still fails.
