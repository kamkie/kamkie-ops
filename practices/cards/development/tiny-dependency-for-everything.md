---
title: Install a package for every small task
verdict: adapt
authority: recommendation
why: Each package adds people and code you now have to trust
do: Write trivial code yourself and use a package where correctness is hard
checked: 2026-12-31
related: update-on-release-day, early-shared-abstraction
---

## Why it is tempting

The package exists, has tests and installs in a second. Writing it again looks like vanity.

## Bad example

Seed Library adds a package that pads a string and gets four more with it. One is abandoned. The team learns about it from a security alert.

## Good example

Padding uses the language's own `padStart`. Time zones, encryption and HTML sanitising use well-known libraries, because homemade versions fail in ways nobody notices.

## Better idea

Before adding one, look at what it brings along, who maintains it and how you would remove it. Wrap it in one file of your own if the answer to the last question is "with difficulty".

## Reconsider when

Your own version starts collecting bug reports about edge cases. That is the moment a library earns its place.

## Sources

- [Our Software Dependency Problem](https://research.swtch.com/deps). A practical checklist for judging a dependency. <!-- check: Many developers have never looked at the full list of transitive dependencies -->
