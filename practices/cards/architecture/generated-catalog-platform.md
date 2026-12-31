---
title: A developer portal for a handful of projects
verdict: defer
authority: recommendation
why: The portal needs more upkeep than the list it replaces
do: Keep one Markdown table and add data when a second reader needs it
checked: 2026-12-31
related: decision-records, central-checkout
---

## Why it is tempting

A searchable portal with owners, docs and health in one place looks like the grown-up answer.

## Bad example

Six projects get a portal with a database, a login and a plugin upgrade every month. People still ask in chat who owns the export.

## Good example

`CATALOG.md` answers "What are you changing?" with a link per project. A small check reports dead links.

## Better idea

Generate a page only when two places need the same fact. Then keep hand-written pages covered by the link check as well, because that is where links rot.

## Reconsider when

Dozens of teams maintain their own entries, or a tool needs to read owners automatically.

## Sources

- [Backstage, Software Catalog](https://backstage.io/docs/features/software-catalog/). Shows the model: metadata files beside the code, collected centrally. <!-- check: metadata YAML files stored together with the code -->
