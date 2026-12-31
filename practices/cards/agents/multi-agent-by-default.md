---
title: Split every task among several agents
verdict: reject
authority: recommendation
why: Each agent makes small decisions the others never see
do: Use one agent for connected work and several for independent questions
checked: 2026-12-31
related: parallel-everything, opposite-model-review
---

## Why it is tempting

Five agents sound five times faster.

## Bad example

One agent builds the export and another builds the import. The first writes `date`, the second reads `day`. A third agent is now repairing both.

## Good example

One agent changes the writer and reader together. Meanwhile three agents each read a different library's documentation and return a short answer with links.

## Better idea

Ask whether you could give the parts to people who may not talk to each other. If that would fail, so will the split.

## Reconsider when

The parts share no decisions, or a written interface with a test already separates them.

## Sources

- [Don't Build Multi-Agents](https://cognition.ai/blog/dont-build-multi-agents). The case against, based on hidden decisions. <!-- check: Actions carry implicit decisions -->
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system). The case for research, with the cost and a warning about most coding. <!-- check: most coding tasks involve fewer truly parallelizable tasks than research -->
