---
name: remediate-dependency-alert
description: "Resolve a named dependency finding and report residual exposure through packaging and rollout."
---

# Trace an alert to the shipped copy

Identify the advisory and its version rules, scan date, component identity, project revision, target artifact and affected environment. Check existing remediation work and applicable vendor guidance.

1. Enumerate direct, nested and bundled copies. For npm use `npm explain <name>` and inspect each installed path. For Gradle inspect the relevant module's runtime selection with the wrapper's `dependencyInsight`. Compare with the packaged inventory.
2. Select a supported parent or dependency release addressing the affected range. Test the smallest compatible change and exercise the consumer. If a fix is unavailable, record the remaining copies, mitigation evidence, owner and revisit event.
3. Rebuild, compare inventories by path and rescan the resulting artifact. Record scanner coverage and data revision. Tie deployment observations to artifact identity and environment.

Return separate states for resolution, package, scan and running versions. Include any remaining affected paths and the recovery trade-off.

## Worked case

An example notice affects parser 1.0. Updating the direct package to 1.1 leaves a nested 1.0 bundled by the importer. Upgrade the importer, inspect both paths in the rebuilt archive and repeat the scan. Until deployment is observed, report the running version as unknown.

## What could fool you?

A clean scan of a source checkout may omit bundled code. If scan coverage changes or a new image digest appears, refresh the comparison on that artifact.
