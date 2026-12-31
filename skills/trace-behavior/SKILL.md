---
name: trace-behavior
description: "Trace what happens to one input and separate observed behavior from historical intent."
---

# Explain one trip through the code

Start with a concrete question and an observable result. Find the owning project, revision, configured entry point and applicable instructions. Use `git grep -n -F 'exportRange'` with a symbol from the caller. Include generated clients or adapters found through the build. Follow one value across each read, transformation and write.

1. For **how**, replay a small example through the project test command or debugger. Note input, output and source location at each boundary. Try a neighboring value that takes another branch.
2. For **why**, use `git log -S 'exportRange' -- path/to/file` and inspect the introducing change, tests, decision and review. Check later reversals. Label inferred motives.
3. Answer in the reader's terms, then show the shortest trace supporting the answer. Point to the first unobserved boundary and a probe that could settle it.

## Worked case

“Why does Monday disappear?” The picker emits Monday. The request sends Monday as an exclusive end. The query correctly excludes Monday. The earlier API decision describes half-open ranges. A one-day export is the decisive replay. The code explains the omission, the decision explains only the server convention.

## What could fool you?

A disabled handler can look identical to the active one. If the running build selects another route, trace that route and revise the explanation.
