---
name: verify-rollout
description: "Connect an artifact to a running target and observe the promised user outcome."
---

# Verify release and recovery

Record the target, intended build and artifact identity, rollout cohort, prior version, representative user action and project's success and recovery criteria. Choose comparable observation windows and check signal freshness.

Follow build → artifact → running instances → actual request. Compare old and new cohorts with request counts, errors, latency and the user outcome. Include cold starts and mixed versions where relevant. Check whether traffic reaches the changed path.

On a recovery trigger follow the project's incident process. Check compatibility of prior code with current data, restore or move forward as appropriate and replay the action. Report deployment coverage, observed outcomes, remaining uncertainty and the next observation if traffic is insufficient.

## Worked case

An export fix reaches two of ten workers. A synthetic request succeeds on a new worker. Sample the old cohort and inspect which workers still consume queued exports. Report partial rollout until the intended population has the build and the exported file includes the last day.

## What could fool you?

Zero errors across zero requests is inconclusive. Reopen verification when the first scheduled batch runs or an artifact changes after the observation.
