---
name: resume-work
description: "Take over a task, reconcile stale receipts and continue the outstanding work."
---

# Resume from current evidence

Find the task by its identity and repository. Read the original outcome, decisions and latest corrections. Locate the active checkout with `git worktree list --porcelain`, compare `git status --short --branch` and `git rev-parse HEAD` with the checkpoint, and check current ownership and running jobs.

For each promised result compare recorded and live inputs, including target, fixtures, flags and artifact. Classify evidence as current, invalidated or unknown. Inspect intervening changes. Recover partially completed operations by checking observable effects first, such as a published change or already-created job.

Continue from the first unmet dependency. Reuse matching evidence, replay affected checks and record the next observation in the same task. Report any changed assumptions, retained work and current endpoint.

## Worked case

A handoff says the writer is ready and the reader needs a replay. The writer has moved and a matching new replay is already running. Attach to it, confirm the input fixture and use the result. Continue the pending reader review afterward.

## What could fool you?

The latest timestamp may belong to another worktree. Match the task ID, repository and inputs. Revisit ownership if a previous writer becomes active again.
