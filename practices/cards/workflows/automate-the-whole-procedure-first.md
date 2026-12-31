---
title: Automate the whole procedure in one go
verdict: adapt
authority: recommendation
why: The full script is written before anyone knows which steps need judgment
do: Start with a script that only prints each step, then automate one step at a time
checked: 2026-12-31
related: dry-run-by-default, runbook-and-run-record
---

## Why it is tempting

The procedure is boring and error-prone. A complete script sounds like the only proper cure.

## Bad example

Two weeks go into a script that rotates a key in Seed Library. Its first real run stops at a confirmation screen that nobody had written down, halfway through and with both keys active.

## Good example

The first version prints "1. Create the new key. Press Enter when done." The second creates the key itself and still asks a person to confirm that clients picked it up.

## Better idea

After three real runs, automate the step that wasted the most time or was got wrong. Some steps should stay manual, and the script is a good place to say why.

## Reconsider when

The task runs daily, has no judgment in it and already has a tested undo. Automate all of it.

## Sources

- [Do-nothing scripting](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/). A script that only prints steps makes later automation easier to start. <!-- check: It lowers the activation energy for automating tasks -->
- [Eliminating Toil](https://sre.google/sre-book/eliminating-toil/). Separates work a machine could do from work that needs judgment. <!-- check: If a machine could accomplish the task just as well as a human -->
- [Is It Worth the Time?](https://xkcd.com/1205/). A quick table for how long an automation may take before it costs more than it saves. <!-- check: before you're spending more time than you save -->
