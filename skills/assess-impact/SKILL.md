---
name: assess-impact
description: "Map exposure before changing a field, default, shared helper or workflow."
---

# Find the consumers a change could break

Write the proposed difference as old input → old output → new output. Identify the owner of the changed promise. Search definitions, call sites, wire names, fixtures, saved data, queued jobs, examples and generated sources in the relevant revisions. Start with `git grep -n -F 'endDate'` using the real external name.

Group consumers by how they would notice. For each, record version, read or write, failure, evidence and recovery. Trace a value through the highest-impact path. For consumers outside the checkout, look for published contracts, support windows and usage evidence. Mark gaps.

Recommend the smallest compatibility change. Show which producer and consumer pairs need a replay, which remain unaffected and the evidence that would change the scope.

## Worked case

Renaming a response field leaves today's UI green. Yesterday's mobile build reads the old key and silently displays an empty list. Keep the alias for its support window and replay an archived response in both readers.

## What could fool you?

A repository search misses saved filters and external clients. Reopen the map if a replay loads older persisted state or the rollout target includes a different consumer version.
