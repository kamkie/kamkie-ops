---
title: Every script starts with a dry run
verdict: adapt
authority: recommendation
why: A preview helps only if it uses the same decisions as the real run
do: Print the exact targets first and apply that same plan
checked: 2026-12-31
related: automate-the-whole-procedure-first, runbook-and-run-record
---

## Why it is tempting

"Preview" sounds safe, so adding the option seems sufficient.

## Bad example

The preview lists 12 files. Before the real run a job creates more, and 340 are deleted.

## Good example

The preview saves a list of 12 files. The real run accepts that list and stops if anything on it has changed.

## Better idea

Show names and not just a count. "Delete 12 files" is easy to approve, and seeing `customers.db` among them is not.

## Reconsider when

The action is harmless and easy to repeat. A preview there only trains people to skip it.

## Sources

- [Terraform, plan](https://developer.hashicorp.com/terraform/cli/commands/plan). Separates a saved plan from a preview that may go out of date. <!-- check: without any intent to actually apply it -->
- [PowerShell, ShouldProcess](https://learn.microsoft.com/en-us/powershell/scripting/learn/deep-dives/everything-about-shouldprocess). Shows how to add a standard preview option to your own functions. <!-- check: -WhatIf and -Confirm support -->
