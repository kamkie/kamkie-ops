---
name: upgrade-dependencies
description: "Update routine dependencies or unblock a stalled bot proposal while limiting unrelated churn."
---

# Upgrade a compatible group

Read project support ranges, package manager version, lockfiles, update policy, active proposals and baseline CI. Identify the smallest group that has to move together from peer ranges, platform constraints, plugins and runtime requirements.

For a **routine update**, reuse a matching bot change or run the project's targeted update command. Inspect the resolved diff and explain transitive changes. For a **blocked update**, reproduce the resolver error, find the conflicting constraint and test the nearest compatible pair. Split a toolchain migration from unrelated bumps.

Check a clean install in an isolated checkout, supported runtimes, the changed consumer and built package. Compare resolved copies using `npm ls <name> --all` or the project's Gradle wrapper with `dependencyInsight --dependency <name> --configuration runtimeClasspath` in the relevant module. Return old and new selections, evidence, deferred items and the manifest plus lock changes to reverse together.

## Worked case

A renderer requires the next minor of its core package. Updating just the renderer fails the peer check. Move the pair together, rebuild and open the exported document in an existing reader. Keep the unrelated test runner change separate.

## What could fool you?

An install with relaxed peer checking can hide broken consumers. Revisit the group if a clean install using project defaults resolves a different copy.
