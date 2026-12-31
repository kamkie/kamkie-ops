# Choose how much process a change needs

Start with the shortest path that lets the next person do their part. You can move to a longer one when a question turns up that the short one can't hold.

| Your situation | Path | What you keep |
| --- | --- | --- |
| The expected behavior is agreed and something breaks it | [Short](short.md) | A failing example, a patch, a test and a review note |
| One owner decides, but the behavior or the limits need writing down | [Full, in one file](full.md#keep-it-in-one-file) | One page that grows with the change |
| Different people settle the need, the behavior and the build | [Full, in separate files](full.md#split-it-between-owners) | An intent, a spec, a plan and a delivery record |
| You want a saved record, because decisions take several sessions or depend on each other | [Resumable interview](resumable/README.md), before any of the paths above | A private record of questions, answers and rejected options |

These paths work with one agent, several agents or by hand. The project decides who approves a change, which checks apply and how it is released.

## Two ways to work out the intent

| Skill | How it works | Pick it when |
| --- | --- | --- |
| [Draft intent](../skills/draft-intent/SKILL.md) | Drafts first, then asks about gaps | You have a request or notes and want something to correct |
| [Design interview](../skills/design-interview/SKILL.md) | Asks first, challenges the plan, then writes | The direction is uncertain or may conflict with earlier promises |

Both leave files unchanged when you ask for advice only. "Interview me about export tags, no edits" gives you proposed wording in chat. "Interview me about export tags and update the docs" updates the docs.

## Copy a starting file

Run this from the home. The last argument is the new path in your project. The command stops if something already exists there.

```sh
node workflows/copy.mjs change ../day-log/docs/changes/export-tags.md
```

Run `node workflows/copy.mjs` to list what you can copy. You can also copy the files from [templates/intent](../templates/intent/README.md) by hand. To undo it, delete the new file.

[See every path filled in for Day Log](../templates/intent/examples/day-log/README.md) · [Try, choose or remove these options](../docs/options/design.md)
