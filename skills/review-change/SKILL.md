---
name: review-change
description: "Use a built-in review or run a focused second pass on an exact revision."
---

# Review the behavior at risk

Start with the project's usual review, including the client's built-in review when available. Record what it compared and any unreviewed local edits. For a manual pass, inspect the target, merge base, head, `git diff <base>...<head>`, linked decisions and affected tests.

Choose a focused follow-up where the first pass leaves uncertainty. Trace one changed behavior into a real caller. Try a previously accepted input, failure, retry or mixed-version consumer. For a cleanup review, examine duplicated rules and guards against the actual data boundary. For independent review, give another reader the same revisions and contract and gather findings before sharing conclusions.

Return actionable findings by consequence with file and line, trigger, observed or predicted failure, evidence and smallest check. Merge duplicates by cause. Explain dismissed findings and untested paths. On a new head check the repairs and affected callers again.

## Worked case

The standard review finds no issue. A focused pass completes A after B and sees stale data. Report the assignment that commits A, the request order and expected B. If the framework already cancels A, test whether the callback can still run.

## What could fool you?

Two reviewers can rely on the same faulty mock. Reconsider a finding when replay on the real path contradicts it. Distinguish a self-check from an independent review.
