---
name: split-tasks
description: "Prepare an ordered backlog or a linked stack from a brief and actual repository boundaries."
---

# Split a feature into independently checkable changes

Find the first end-to-end observation a user can make. Sketch its dependencies from client through storage. Mark the seam where an old version has to keep working.

For each slice, write a draft issue with **outcome, owner, prerequisites, sample input, acceptance check, preserved case, rollback**. Draw links from prerequisite to dependent. Resolve cycles by introducing a compatible intermediate state. Put shared file changes under one owner.

Use separate changes for independent outcomes. For a dependent stack, record the base of each change, show what a reviewer can run at that point and refresh child comparisons after parent changes. Return a first actionable slice and the remaining order, including the final cleanup trigger.

## Worked case

A saved filter needs a new range. First read optional ranges and prove old filters still load. Next expose saving and reopening a range. Then migrate old records if adoption warrants it. The second change depends on the first. Documentation for unsupported clients can proceed independently.

## What could fool you?

A database ticket, API ticket and UI ticket can all close while reopening still loses the range. Combine them into one working slice if none has a testable intermediate contract.
