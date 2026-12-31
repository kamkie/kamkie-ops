---
name: fix-regression
description: "Fix behavior that used to work and preserve the neighboring case."
---

# Repair a regression at its source

Find the project's acceptance example, last known good build and failing build. Record local edits and compare the affected path between revisions. Use the same input and configuration for both. With an automated, reliable replay and a long history, narrow the interval in a disposable checkout using Git bisect.

1. Add a check at the interface where the symptom appears. Run it on the broken version and inspect the actual assertion.
2. Follow the first divergent value upstream. State a prediction and test it by changing one condition. Correct the responsible transition.
3. Repeat the original path through the application and test an adjacent case plus a failure or retry. Inspect the final diff for unrelated effects and follow the project's delivery process.

Report broken and repaired observations, check commands and the remaining uncertainty about the introduction point.

## Worked case

The earlier list ignores old responses. After a refactor A overwrites B. Tag each request with a sequence number and commit success or error only for the current number. Replay A → B → A with the first A last. A folder-ID comparison alone fails that case.

## What could fool you?

A failing assertion caused by test setup proves little. Confirm that the symptom appears after the user action. If the old release fails too, revisit the claim that the latest change introduced it.
