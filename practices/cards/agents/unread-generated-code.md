---
title: Ship generated code without reading it
verdict: adapt
authority: recommendation
why: It is a fine way to learn from a throwaway and a poor way to run a service
do: Decide first whether the code will be deleted or maintained
checked: 2026-12-31
related: agent-says-done, time-boxed-bet
---

## Why it is tempting

It works on the first try, and reading it takes longer than making it.

## Bad example

A weekend prototype of the berth map goes live because "it already works". It loads every visitor's phone number into the page.

## Good example

The prototype uses invented data, answers "can people find a free berth?" and is deleted. The real version is reviewed like any other change.

## Better idea

Put the prototype somewhere that cannot become production, with no real data and no deployment.

## Reconsider when

The tool is only for you, touches nothing private and you are happy to lose it.

## Sources

- [Not all AI-assisted programming is vibe coding](https://simonwillison.net/2025/Mar/19/vibe-coding/). Separates the two activities and says when each is fine. <!-- check: building software with an LLM without reviewing the code it writes -->
