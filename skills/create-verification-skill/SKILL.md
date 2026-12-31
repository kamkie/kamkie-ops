---
name: create-verification-skill
description: Build a repeatable check that uses an app the way a person does and proves the result. Use when a project has no reliable way to show that a feature works, or when a command can report success with a wrong result. Do not use to refresh an existing check (maintain-verification-skill) or to measure speed (benchmark-checklist).
---

# Create a check people can repeat

The result is a feature map in the project that owns the app. Each example names one thing a person wants, the action they take and what they can observe afterward.

## 1. Learn how the app is used

Read the project's instructions, scripts and tests. Find out:

- what a person opens or runs, and the command that starts it
- what they can see, open or receive when it worked
- which inputs, services or accounts it needs
- how to run it without touching anyone's real data

Reuse the project's test tools when they already drive the app. Ask only for facts the project cannot answer. If the app does not start, report that first.

## 2. Pick the example that could fool you

Choose one important action. Describe a run that looks successful and is wrong, such as an old file left in place, a missing last row or a message that was never sent. Then add a valid case close to it, such as an export with no entries. The check must fail on the first and pass on the second.

## 3. Write the map

Copy the shape of [the Day Log map](../../examples/improve/day-log/feature-map.json). Keep the new map beside the app. In each case:

- `given` places starting files in a fresh temporary folder, dated 2001
- `run` is the real entry point, written as a list of arguments
- `expect` checks the exit code, messages and files a person would open
- `written` fails when a file is left over from before the run
- `needs` names a missing service or account, so the result reads "blocked" rather than "failed"

The runner covers commands and files. For a web page, API or desktop app, point `run` at a script using the project's own browser or HTTP test tool. That script writes what it observed to a file the map can check. Follow the action through the visible interface.

The temporary folder isolates files only. Give databases, ports and accounts their own test setup.

## 4. Show that it catches a defect

Add a small broken entry point for each known defect under `knownDefects`, then run these from this home:

```sh
node tools/improve/verify.mjs prove path/to/feature-map.json
node tools/improve/verify.mjs accept path/to/feature-map.json
```

`prove` checks that the healthy version passes and that each defect breaks the example you named. `accept` replays the healthy version and records which source it covered.

If the project should work without this home, copy `verify.mjs` and `lib.mjs` next to the map, or write the same example as a test in the project's own framework. Prefer the second when that framework can already observe the result.

## 5. Hand it over

Add the command to the project's instructions. Report what a person can now confirm, which defect the check caught and what remains untested. Suggest [maintain-verification-skill](../maintain-verification-skill/SKILL.md) for when the app changes.
