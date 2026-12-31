---
title: Accept the agent's summary as the result
verdict: reject
authority: recommendation
why: A confident summary reads the same whether the work is finished or not
do: Look at the changed behavior or at raw output you can check
checked: 2026-12-31
related: exit-code-means-success, agent-writes-its-own-proof
---

## Why it is tempting

The summary is clear, complete and arrives with a tick next to every item.

## Bad example

"All tests pass and the export is fixed." The tests ran in another folder. The export was never opened.

## Good example

The report gives the command, the revision and the two exported dates. The reviewer runs the same command and sees the same dates.

## Better idea

Ask for the evidence at the start. "Finish by showing the exported file" changes what the agent does, and not only what it reports.

## Reconsider when

The result is trivial to see, such as a corrected typo in the diff in front of you.

## Sources

- [Large Language Models Cannot Self-Correct Reasoning Yet](https://arxiv.org/abs/2310.01798). In these tests, models struggled to correct themselves without outside feedback. <!-- check: struggle to self-correct their responses without external feedback -->
