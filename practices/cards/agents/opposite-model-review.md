---
title: Have a different model review the work
verdict: adapt
authority: recommendation
why: It brings a different view, and it also invents problems
do: Treat each finding as a claim to test, and let a person do it when only one model is available
checked: 2026-12-31
related: multi-agent-by-default, agent-says-done, required-vendor
---

## Why it is tempting

A second model feels like a second expert, and agreement feels like proof.

## Bad example

The reviewer reports nine findings. All nine are "fixed". Four were wrong, and one of those fixes broke the empty export.

## Good example

Each finding gets a failing example or a short reason why it does not apply. Two are real. The description lists what happened to all nine.

## Better idea

Give the reviewer the goal and the change, without your own conclusion. Ask it to break one specific promise.

## Reconsider when

Reviews keep returning nothing that you can reproduce. Use the time for a real run instead.

## Sources

- [LLM Evaluators Recognize and Favor Their Own Generations](https://arxiv.org/abs/2404.13076). Evidence that a model can prefer its own output, which is a reason to use another. <!-- check: self-preference, where an LLM evaluator scores its own outputs higher -->
