---
title: Put everything in one big agent instruction file
verdict: reject
authority: recommendation
why: The two rules that matter compete with a tour of the folders
do: Keep commands and unusual rules, and link to the rest
checked: 2026-12-31
related: required-vendor, everything-in-context
---

## Why it is tempting

If the agent forgot something once, adding a line feels like a permanent repair.

## Bad example

`AGENTS.md` has 900 lines. It explains the folder tree, which the agent could list itself. "Never edit generated files" is on line 640.

## Good example

The file has 40 lines: how to build and test, three rules that are surprising here, and links to guides by task.

## Better idea

Turn a rule into a check where possible. A test that rejects edits to generated files works for every agent and every person. Delete one line for each line you add.

## Reconsider when

You measure real tasks with and without a longer section and it helps.

## Sources

- [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988). Context files did not generally raise success and added over 20% cost, though agents did follow specific instructions. <!-- check: does not generally improve task success rates -->
- [Claude Code, Memory](https://code.claude.com/docs/en/memory). Advises short files and says they are guidance rather than enforcement. <!-- check: Longer files consume more context and reduce adherence -->
