---
name: migrate-framework
description: "Plan and implement a breaking framework upgrade across consumers and build tooling."
---

# Move a framework in reversible steps

Read the project's version matrix, supported release path, generated code and migration notes. List runtime, build plugin, adapters, persisted formats and downstream clients. Establish a clean baseline with a representative build and user journey.

Choose an incremental path through supported intermediate versions, or isolate an incompatible runtime behind a versioned boundary. Apply the project's migration tool to one representative module. Inspect the generated diff, separate mechanical edits from changed semantics and test startup, shutdown, error handling and an existing client.

Repeat verified steps across modules. Track remaining callers, mixed-version behavior, reversible checkpoints and the first incompatible write. Practice recovery against a disposable copy. Return the version sequence, observed failures, checks and retirement conditions for each adapter.

## Worked case

A serializer upgrade changes absent fields to explicit nulls. Migrate one reader to accept both. Compare old and new payloads, then move writers. Keep the reader compatible during rollback and test restoring an older writer.

## What could fool you?

Compiling every module misses wire changes. If older consumers reject the new output, keep the old serialization contract while migrating the runtime.
