---
name: watch-ci
description: "Diagnose failed, missing or stalled checks for a specific proposed change."
---

# Follow checks through failure or completion

Resolve the live head, target, event, expected jobs and any temporary merge revision. Use the project's check view. On GitHub try `gh pr checks <number>` and inspect a run with `gh run view <id>`. On GitLab inspect the matching pipeline, child jobs and retry history.

Compare queued, running, skipped and missing jobs with the workflow rules. Follow timestamps, stage progress, runner availability and timeout headroom. On failure inspect the earliest actionable error and its input. Separate a code failure from setup, cancellation and infrastructure loss.

Reproduce the narrow failure where possible. Apply a scoped repair through the project workflow or retry a confirmed transient failure when appropriate. Follow the replacement through completion. Return head, run, failing or missing step, diagnosis, corrective action and coverage gap.

## Worked case

A documentation-only filter suppresses a job after a generated fixture changed. Check the event and changed paths. Run the missed fixture check locally and correct the filter when in scope. Report which proof came from local execution.

## What could fool you?

A silent log during dependency restore can mean queueing or buffered output. Inspect worker activity before treating the run as stalled. Restart the assessment if the head changes.
