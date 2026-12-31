---
name: handoff-work
description: "Prepare a short checkpoint or a full handoff for an interrupted or multi-owner task."
---

# Pause or transfer work with a verified next step

Locate the existing task record. Reconcile the original request, later corrections, accepted decisions, explicit holds and unfulfilled outcomes against current files, checks and remote state. Use the same task location for the transfer.

For a **quick pause**, fill in the first three lines. For a **transfer**, include the rest.

- Outcome and requested endpoint ___ · Decisions and remaining work ___
- Repository, active worktree, head, local changes and owner ___
- Last verified example and command ___ · Next action and expected result ___
- External change, base, check and review revisions ___
- Running jobs, ownership and how to observe them ___
- Dependencies, unresolved question, who has it and what can proceed ___
- Recovery point and temporary assets still needed ___

Check that a new reader can locate the work and repeat the next observation. Mark who owns edits after transfer. Keep the durable state with the task and share a suitable summary with the recipient.

## Worked case

“Fix the export through Ready. Preserve inclusive dates. Reader B tested against writer A. Writer C is now available. Next replay month-end against C, then update the review. The overnight build remains active under the release owner.”

## What could fool you?

A green checkpoint without the tested input can refer to an outdated writer. Reopen the handoff if its revision, working changes or decision changed while preparing it.
