---
name: hillclimb
description: Improve one measured result through a series of small experiments, keeping only changes that help and still pass the tests. Use for sustained work toward a numeric target such as time, size or accuracy. Do not use for a single known fix, for goals without a trustworthy number or to verify one speed claim (benchmark-checklist).
---

# Improve one number

## 1. Agree what better means

Name the number, the direction, the target and what must stay correct. Choose a case that shows the real complaint. If the number can improve while the person's experience gets worse, choose another number.

Copy [the example goal](../../examples/improve/climb/goal.json) and set:

- `files`: what experiments may change
- `harness`: the measurement and test files, which stay fixed
- `metric`: a command whose last line is `{"value": 20100, "work": 200, "errors": 0}`
- `gate`: the tests that must keep passing
- `target` and `minAttempts`: when to stop

Check that the metric tells a slow case from a fast one. For time measurements, go through [benchmark-checklist](../benchmark-checklist/SKILL.md) and use at least five samples.

## 2. Work on a branch

Commit or save your work first. The tool replaces the listed files while it compares versions, so close other programs that edit them.

```sh
node tools/improve/climb.mjs start path/to/goal.json --state path/to/ignored-folder
```

## 3. Try one idea at a time

Read the earlier attempts. Say what the idea changes and why it should help, then edit only the listed files and run:

```sh
node tools/improve/climb.mjs try --state path/to/ignored-folder --idea "Halve the search range because the list is sorted"
```

The tool runs the tests, then measures the best version and yours in turn. It keeps a clear gain and restores the best version otherwise. Every edit is saved under `attempts/`, so a rejected idea can be recovered. After an interruption, run `recover`.

Commit each kept change separately. Restored ideas are useful too: the ledger stops the next person from repeating them.

## 4. Know when to stop

Stop at the target, when remaining ideas cost more than they would save, or when the measurement no longer reflects the real problem. After several failed ideas, study the slow part again before trying another variation.

Keep the target as agreed. If it proves unrealistic, show the evidence and let the owner choose a new one.

Finish with the full test suite and a new input that was not used during the experiments. Report the start and end values, what was kept, what was tried and the best remaining idea.
