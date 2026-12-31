---
name: recap-work
description: Rebuild where recent work stands from its records and check that against the current repository. Use for "where did I leave off", "catch me up on X" or before resuming work after a break. Do not use to extract lessons (capture-lesson) or when the user already supplied a complete, current handoff.
---

# Pick up where work stopped

## 1. Set the limits

Name the topic, app and period. Use the last seven days when none is given, and say so. Read only folders and conversations that belong to this work and that the user has made available.

## 2. Read the records

```sh
node tools/improve/recall.mjs path/to/engineering-home --app day-log --topic export
```

This reads `apps/<key>/_private/runs/<id>/` and `_private/runs/<id>/` in the primary checkout, even when you name a linked worktree. Leave out `--app` to include work across apps. It understands the `run.jsonl` written by [tools/home](../../docs/options/state.md). By hand, use a `README.md` with a title and `Status:` and `Next:` lines. Add a `run.json` when you also want the branch checked:

```json
{
  "goal": "Keep the last day in exports",
  "status": "fix tested, not shared yet",
  "updated": "2030-01-31",
  "repo": "../../../../../../day-log",
  "branch": "fix-last-day",
  "commit": "1a2b3c4",
  "open": ["Older reader not tested"],
  "next": "Open the new report with the older reader"
}
```

`repo` is relative to the run folder. If there are no records, use the project's branches, issues and reviews.

## 3. Check what is true now

Records describe the past. Check each branch, review and issue before repeating its status. Look for work by others on the same code, reverted fixes and newer decisions. When a record and the repository disagree, report the current state and mention the difference.

## 4. Answer briefly

- **Now:** what works and what does not, in one or two sentences
- **Threads:** one line each, with its current state and a link
- **Watch for:** failed attempts and open questions
- **Next:** one concrete action

Separate what you checked from what a record claims. If the user asked to resume, continue with the next action.
