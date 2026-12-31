---
name: simplify-diff
description: "Edit a requested diff or review cleanup opportunities against local conventions."
---

# Simplify a diff without losing behavior

Find the actual comparison base and changed files. For committed work use `git diff <base>...HEAD` with the verified target. Check staged, unstaged and new files separately when they belong to the requested work. Read adjacent code, callers and failure tests.

Classify candidates by the behavior at risk. Look for repeated conversions, wrappers without a distinct contract, redundant checks, type casts that hide missing cases, obsolete comments and unreachable branches. Trace guards back to their input source. Identify the guarantee that would make each removal safe.

For **review**, return location, proposed simplification, benefit and a counterexample to test. For **editing**, establish baseline behavior, simplify one unit, rerun normal and failure cases and inspect the resulting diff. Return the checks, retained protections and reasons. Isolate mechanical edits when it makes reversal easier.

## Worked case

Two functions each filter the same already-validated array. Keep one pure filter at the shared boundary. Keep the remote payload check because untyped JSON reaches it. Replay a valid list, empty list, malformed payload and duplicate IDs before and after.

## What could fool you?

Removing a repeated-looking check across an await can accept stale state. Complete two loads in reverse order. Reconsider the removal only when the operation has an equivalent freshness guarantee.
