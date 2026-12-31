---
title: A merge queue for the main branch
verdict: defer
authority: recommendation
why: It solves a traffic problem that a quiet repository does not have
do: Require an up-to-date branch and add a queue when waiting starts to hurt
checked: 2026-12-31
related: long-lived-branches, retry-until-green
---

## Why it is tempting

Two changes can each pass and still break together. A queue prevents that completely.

## Bad example

A repository with four merges a week adds a queue. Each merge now runs the checks twice, and one unreliable test blocks everybody.

## Good example

The branch must be current before it merges. That costs one extra run now and then, and the main branch stays green.

## Better idea

Count two things for a month: main breaking after two good merges, and time spent updating branches. Repair unreliable tests before turning a queue on.

## Reconsider when

People update the same pull request several times a day because others keep merging first.

## Sources

- [GitHub, Managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue). Explains what it adds to the simpler up-to-date rule. <!-- check: automating pull request merges into a busy branch -->
