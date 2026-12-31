---
name: ship-change
description: "Prepare, publish and verify a change through the project’s requested delivery stage."
---

# Take a change to its requested destination

Identify the target repository, branch, project contribution process, actor, current diff and requested endpoint. Check the effect of publication and integration on deployments. Map each promised outcome to a check and note what the project's CI will cover.

1. Review the outgoing changes and commits, run the focused checks, and prepare the scoped commit and change description. Include example, risk, verification and reversal.
2. Follow the project publication route. Read the resulting change back and confirm author, base and head. Track required checks, independent review, conflicts and unresolved discussions. Repair failures and refresh evidence on the resulting head.
3. At readiness, verify the live head and project requirements. When integration is in scope, use the project's guarded merge path and confirm the landed change on the target. For rollout, identify the resulting artifact and observe the user path.

Report the endpoint actually reached, revision, review and check evidence, remaining dependencies and any cleanup performed.

## Worked case

A change is ready at revision B. A last-minute lockfile repair creates C. Recheck C's consumer, comparison, CI and review scope before reporting readiness. If delivery ends at Ready, describe deployment as pending a later release.

## What could fool you?

A green badge for the base branch can hide a skipped change workflow. Inspect its event and tested revision. Reassess whenever target movement changes the integration result.
