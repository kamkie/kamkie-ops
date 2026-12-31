---
name: prune-notes
description: Review saved notes, rules and agent instructions, then merge, shorten or remove those that no longer help. Use when guidance has grown long, contradicts itself or describes old behavior, or after a check replaces a written rule. Do not use to delete task evidence, decisions with ongoing effect or files owned by someone else.
---

# Keep guidance short and current

## 1. Find candidates

```sh
node tools/improve/prune.mjs path/to/notes
```

The report lists overdue reviews, dead links, near copies and rules that name a working check. It changes nothing. Word overlap cannot detect a contradiction, so read related notes together. For a large instruction file, go through its sections by hand.

## 2. Ask what each note changes

Keep a note when someone would probably make a costly mistake without it. Then:

| Finding | Action |
| --- | --- |
| A check now prevents the mistake | See it fail on the original mistake, then remove the note |
| Two notes say the same | Merge them in the place people already look |
| It describes old behavior | Correct it from the source, or remove it |
| Two notes disagree | Find the deciding fact or ask the owner. Keep both until then |
| Nobody can say when it helped | Try a task without it before removing it |

An old date alone is no reason to delete. Rare safety rules may go unused for years and still matter.

## 3. Remove safely

Search for links to the note before removing it. Make the change as an ordinary reviewed edit, so history can restore it. For notes outside version control, show the list and get the owner's agreement before deleting.

For guidance many tasks rely on, compare the shorter version using [evaluate-guidance](../evaluate-guidance/SKILL.md).

Report what was removed, merged and kept, with a reason for each removal.
