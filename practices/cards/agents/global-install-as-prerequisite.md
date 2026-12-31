---
title: Ask contributors to install global agent settings first
verdict: reject
authority: owner
why: A fresh clone then behaves differently on every machine
do: Make the project work alone and offer shared settings as an extra
checked: 2026-12-31
basis: docs/INTENT.md, goals 1 and 2
related: central-checkout, unreviewed-skill
---

## Why it is tempting

You install once and every project improves.

## Bad example

A new contributor's agent skips the export check. The rule lives in the maintainer's home folder, and the project never mentions it.

## Good example

The project's own `AGENTS.md` names the check and the command. The shared home adds a better comparison guide for those who have it.

## Better idea

Try a fresh clone with an empty home folder. Whatever the agent now gets wrong belongs in the project.

## Reconsider when

The setting is personal, such as tone or language. Then it belongs in the home folder and not in the project.

## Sources

- [Claude Code, Memory](https://code.claude.com/docs/en/memory). Describes separate project, personal and organisation instructions. <!-- check: context, not enforced configuration -->
