---
name: check-compatibility
description: "Check producer and consumer compatibility using actual serialized inputs and outputs."
---

# Exercise both sides of a contract

Read the supported version pairs and name which side owns each promise. Pin builds and choose one normal input, one ambiguous boundary and one rejected input. Establish the expected meaning independently of the implementation.

Capture the producer's actual output. Replay it through the real consumer. Compare old → old, new → old, old → new and new → new for supported combinations. Note omitted pairs and why. Check status, headers, missing versus empty values, ordering and the final user result where relevant.

Return a row per pair with input, first differing boundary, expected and actual outcome, evidence and owner. Mark fixture-only or schema-only evidence explicitly. Recommend an upgrade order and rollback pair.

## Worked case

A new writer emits an empty array where an old reader expects an absent field. Both schemas validate. The reader interprets absence as all folders and an empty array as none. Replay a saved “all” selection and preserve its meaning.

## What could fool you?

A generated client and service built from the same new schema can share a mistake. Recheck with the oldest supported binary and a previously saved example.
