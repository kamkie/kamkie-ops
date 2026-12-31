---
name: inspect-worktrees
description: "Assess ownership, activity and integration before reclaiming task worktrees."
---

# Inventory worktrees before cleanup

From the project run `git worktree list --porcelain`. For each relevant path inspect `git -C "<path>" status --short --branch`, HEAD, upstream, untracked and ignored assets, linked changes, task ownership, active sessions and jobs. Identify the primary checkout and shared state.

Fetch the integration target where appropriate. Check ancestry with `git merge-base --is-ancestor <tip> <target>`. For squash or rebase compare the landed patch and review record, including later commits on the source. Classify each entry as active, unresolved, retained for data or verified disposable.

For an inventory, return candidates and reasons. For requested cleanup, recheck owned disposable entries, use the project's normal Git worktree removal, then relist worktrees and verify retained checkouts. Report branches separately.

## Worked case

Two worktrees show a merged change. One contains an ignored local database. The other has a newer unpushed commit. Retain both and account for the database and extra commit before reconsidering removal.

## What could fool you?

A clean Git status misses ignored files and active jobs. A merged label may refer to an older head. Refresh the inventory when a session resumes or the branch advances.
