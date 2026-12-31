---
name: prevent-mistakes
description: Find mistakes that keep coming back across tasks, prevent them with the strongest practical guard and check whether they stop. Use when a user repeats a correction, when reviews keep finding the same problem or when written guidance is being missed. Do not use for a single lesson from the current task (capture-lesson).
---

# Stop a repeated mistake

## 1. Show that it repeats

Look through review comments, reverts, fixes and corrections the user has made available. Keep to the named projects and period. Record each case in the [corrections format](../../examples/improve/lessons/corrections.json), in an ignored folder when the source is private. Include tasks where the decision went well, so you can tell how often it fails.

```sh
node tools/improve/corrections.mjs recurring path/to/corrections.json
```

Group by the missed decision. Several reminders in one task count once. Two separate tasks make a pattern worth examining. One serious mistake can justify a guard without waiting for a second.

## 2. Choose a guard

Start at the top and stop at the first one that fits the cost of the mistake:

1. **Remove the choice.** One supported way, one owner for each fact.
2. **Make the wrong version fail early**, through types or input validation.
3. **Check it** with a test or lint rule whose message names the fix.
4. **Explain it**, when the decision needs judgment.

If written guidance was present when the mistake happened, find out whether it was read. Unread guidance has a discovery problem. Guidance that was read and missed needs a stronger guard, not a louder sentence.

## 3. Prove both sides

Run the guard against a real past miss and see it fail. Then run it against a valid neighbor and see it pass. A guard that blocks good work will be switched off.

## 4. See whether it stopped

After the change, keep recording both misses and tasks where it went well.

```sh
node tools/improve/corrections.mjs effect path/to/corrections.json --decision name --since YYYY-MM-DD
```

A few clean tasks are encouraging and prove little. If a miss returns, replay it against the guard before adding another. Remove the written rule once a guard makes it unnecessary, using [prune-rules](../prune-rules/SKILL.md).

Report the pattern with its evidence, the guard, why a stronger one did not fit and the results so far.
