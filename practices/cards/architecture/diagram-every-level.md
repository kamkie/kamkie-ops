---
title: Diagram the system down to the classes
verdict: adapt
authority: recommendation
why: Detailed diagrams are wrong within weeks and still look official
do: Draw who uses the system and what its main parts are, then stop
checked: 2026-12-31
related: decision-records
---

## Why it is tempting

A complete set of diagrams feels like real documentation.

## Bad example

A 60-box class diagram is exported as an image. The first renamed class makes it wrong, and nobody has the original file.

## Good example

One drawing shows visitors, the harbour office and the payment provider around Harbor. A second shows the web app, the service and the database. Both are text files that change in the same pull request as the design.

## Better idea

Add a sequence for the one flow people keep getting wrong, such as a hold that expires during payment. It will save more questions than any overview.

## Reconsider when

A safety review requires more detail. Generate it from the code on demand.

## Sources

- [C4 model, Diagrams](https://c4model.com/diagrams). The author of four levels says two are usually enough. <!-- check: sufficient for most software development teams -->
