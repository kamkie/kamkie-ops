---
name: eval-instructions
description: Compare current and proposed agent instructions on the same tasks, with a blind review and a decision rule set in advance. Use before adopting a skill or instruction change whose effect is uncertain, or when asked whether guidance really helps. Do not use for typo fixes, for code that ordinary tests can check or to choose between AI models.
---

# Find out whether guidance helps

## 1. Decide in advance

Write one question, such as "Does this stop false success reports?" Copy [the example study](../../examples/improve/guidance/study.json) and choose:

- **target** tasks based on failures you want to stop
- a **fresh** task with the same kind of failure in a different setting, kept away from whoever writes the guidance
- a **control** task that already works and could be harmed
- checks that read the result, not the agent's description of its process
- the wins required and losses allowed

Write prompts as a person would. Leave out words such as "test" or "compare", and do not hint at the answer. Try the current guidance once. If it already passes everything, the tasks are too easy to show a benefit.

## 2. Run matched tasks

```sh
node tools/improve/evaluate.mjs prepare path/to/study.json --out path/to/ignored-folder
node tools/improve/evaluate.mjs run --out path/to/ignored-folder -- your-agent-command
node tools/improve/evaluate.mjs collect --out path/to/ignored-folder
```

Every task runs once per version and trial, in a separate folder and random order. The agent receives the prompt on standard input. Without a command-line agent, follow `todo.md` in fresh sessions and save each reply, then run `collect`.

Repeating `run` retries only failed runs, in the folder they left behind. After `collect`, prepare a new study instead.

Have each check confirm that the task was attempted. A guess can match the expected answer.

Keep the model, settings and permissions identical. Turn off personal instructions where the client allows it, because they reach both versions and can hide a difference. Check a session's own record to confirm it read the guidance. The separate folders do not stop an agent from reading elsewhere on the machine.

## 3. Review without the labels

Give the reviewer only `packet/`, with permission to edit the score sheets. Use someone who did not write the guidance. Ask for `scores-1.json` in one session and `scores-2.json` in another. The second swaps left and right, and an answer that flips counts as a tie. A reply can still reveal its source by quoting the guidance, so note when that happens.

If the checks answer the question, skip this step and use `--checks-only`.

## 4. Decide

```sh
node tools/improve/evaluate.mjs score --out path/to/ignored-folder
```

Read the actual results before accepting the verdict. Unfinished runs count as failures and block adoption. A harmed control blocks it too.

- **Adopt** when the rule is met and the results make sense.
- **Revise** when it helps the target and harms something else. Use new fresh tasks next time.
- **Drop** when there is no difference. Shorter guidance is better when results match.

One trial per task shows that something can happen. Use several trials before claiming how often. Report the model, the settings, all results and what the study cannot show.
