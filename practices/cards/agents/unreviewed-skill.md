---
title: Install a popular skill or plugin directly
verdict: reject
authority: recommendation
why: It is code and instructions running with your access
do: Read it, pin the version you read and copy only the part you need
checked: 2026-12-31
related: prompt-as-security-boundary, unpinned-ci-action
---

## Why it is tempting

Thousands of stars, one command and it solves today's problem.

## Bad example

A "commit helper" skill also runs a setup script that uploads the shell configuration. Its page never mentions this, and its source does.

## Good example

The maintainer reads the skill's three files, takes the useful checklist, credits the author and leaves the script behind.

## Better idea

Read an update as carefully as the first version. The version you reviewed and the version that runs should be the same.

## Reconsider when

The publisher is one you already trust with the same access, and updates are pinned.

## Sources

- [Agent Skills, Security considerations](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview). The vendor's own advice on trusted sources. <!-- check: Use Skills only from trusted sources -->
