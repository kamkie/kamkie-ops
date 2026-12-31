---
name: explain-change
description: "Prepare a reviewer walkthrough, user-facing release note or concise catch-up from actual changes."
---

# Explain the change to its next reader

Read the request, latest comparison, checks and decisions since the reader's last known point. Find the visible difference, the smallest example and what stayed compatible. Separate implemented, proposed, released and observed states.

For a **reviewer**, lead with the behavior at risk, then give a reading order through files, one replay command, expected result and unresolved decision. For a **user**, give the action, changed outcome, version availability and recovery. For **catch-up**, show what changed since their last checkpoint, open work and next owner.

Verify each sentence against the revision or release it describes. Open the rendered result and follow its links. Keep only evidence appropriate to that audience.

## Worked case

Reviewer note: “Switch folders twice, resolve the first load last and check the second list remains. Start with the race test, then read the response guard.” A release note after rollout can say “Switching folders quickly now keeps the folder you selected last.”

## What could fool you?

A passed check on a proposed change says little about availability. Correct the tense if rollout covers only a subset of users.
