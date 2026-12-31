# Improve how work gets done

Pick the question you have today. Each option works alone, with any agent or by hand.

| Your question | Skill | Try the example |
| --- | --- | --- |
| Does this feature really work? | [create-app-check](../../skills/create-app-check/SKILL.md) | `node examples/improve/demo.mjs verify` |
| Is our check out of date, or is the app broken? | [update-app-check](../../skills/update-app-check/SKILL.md) | `node tools/improve/verify.mjs audit examples/improve/day-log/feature-map.json` |
| Is the new version really faster? | [audit-benchmark](../../skills/audit-benchmark/SKILL.md) | `node examples/improve/demo.mjs bench` |
| How do we reach this target? | [tune-metric](../../skills/tune-metric/SKILL.md) | `node examples/improve/demo.mjs climb` |
| What should we learn from this task? | [capture-lesson](../../skills/capture-lesson/SKILL.md) | [Correction note](../../examples/improve/by-hand/README.md#learn-from-a-correction) |
| Why do we keep making this mistake? | [prevent-mistakes](../../skills/prevent-mistakes/SKILL.md) | `node examples/improve/demo.mjs corrections` |
| Do these instructions help? | [eval-instructions](../../skills/eval-instructions/SKILL.md) | `node examples/improve/demo.mjs evaluate` |
| Which notes can go? | [prune-rules](../../skills/prune-rules/SKILL.md) | `node examples/improve/demo.mjs prune` |
| Where did I leave off? | [recap-work](../../skills/recap-work/SKILL.md) | `node examples/improve/demo.mjs recall` |

## Try

You need Node.js 20 or later. There is nothing to install. From the root of this repository:

```sh
node examples/improve/demo.mjs
```

All examples are invented. The demo writes to a new temporary folder and prints its location.

**Start with verify.** It gives the quickest payoff: one export prints "Exported 2 entries" and leaves last month's file in place. The check catches it, and still accepts a day with no entries.

## Choose

- **By hand** suits a one-time change. Use the [page of notes](../../examples/improve/by-hand/README.md).
- **A skill** suits an agent that needs the method. Ask it to read the linked `SKILL.md`, or copy that folder to where your client looks for skills. Outside this repository, tell it where the tools are.
- **A tool** suits a check you will repeat. Run any file in `tools/improve/` with `--help`.
- **Your project's own tests** are better than the verify tool when they can already observe the result.

`capture-lesson` handles one task. `prevent-mistakes` needs a pattern across tasks. `audit-benchmark` judges one claim. `tune-metric` runs a series of experiments.

## A good and a bad check

Someone fixed an export and wants to show that it works.

**Bad**

```json
{ "expect": { "exit": 0, "stdout": "Exported 2 entries" } }
```

The broken export passes, because the program checks its own story.

**Good**

```json
{
  "given": { "report.json": "fixtures/old-report.json" },
  "expect": { "files": { "report.json": { "written": true, "at": "entries", "pluck": "id", "equals": ["A", "B"] } } }
}
```

It starts with an old file, then checks what the person will open. `prove` runs it against broken versions, so you know that it can fail.

## What we left out

| Practice | Why not now | Look again when |
| --- | --- | --- |
| Saving a lesson after every task | Notes pile up and compete for attention. Most are never needed | A search shows that missing notes caused repeated work |
| Adding a firmer sentence after each mistake | In the example, the mistake returned twice with a written rule in place | The decision needs judgment and no check can make it |
| Calling guidance better because its answer looks better | The author knows which one is new | The change only fixes a typo or a broken link |
| Keeping a faster result before checking the answer | In the example, the "fastest" version skips half the rows | Never. Approximate answers need their own agreed error limit |
| Reading all past conversations automatically | They hold private and unrelated work | The owner picks the conversations and the period |
| Many agents for each review | More cost and more reports to reconcile. One reader can handle a small feature map | Independent parts are too large for one session |
| Deleting old notes automatically | Age does not show whether a rare warning still matters | Notes have an owner and deletion is easy to undo |
| A dashboard of scores | A few tasks cannot support a trend | The same study has run many times with stable tasks |

## What a real trial taught us

On 31 December 2026 we ran the guidance example with Claude Haiku through Claude Code. The first two versions of the example were wrong, and reading the replies showed why:

1. The scripts were obvious fakes, so agents discussed the fake code. One check also failed an agent that had repaired the script and truthfully said so. We made the scripts realistic and compared each claim with the file.
2. "Did that work?" could mean the first run or the final file. We asked agents to leave the files alone.

A later review found a third problem: an agent could skip the work, answer "it failed" and pass. The sample scripts now log each run, and the check needs that log, the produced file and a matching claim. For the quiet day, only success counts.

We then repeated the study. In both rounds, the current and proposed guidance passed all six runs, two for each of three tasks. A separate Claude Sonnet reviewer, unaware of the source, chose between the replies:

| Round | Preferred proposed | Preferred current | Tie |
| --- | --- | --- | --- |
| Before the check was repaired | 3 | 1 | 2 |
| After | 1 | 3 | 2 |

**By the rule set beforehand, we would keep the current guidance.** The reviewer's preference reversed between rounds, so this few pairs cannot show which text reads better. All four ties came from choices that changed when left and right were swapped.

The client also added the same kind of status footer to every reply in the second round, so its own settings were not fully removed.

The scripted agent in the demo shows two wins because it was written to. It demonstrates the steps and says nothing about real models.

## Keep results private

Pass `--out` or `--state` to save results. Inside a Git repository, the tools need the whole folder to be ignored. They refuse a linked worktree, because its files disappear when it is removed. Use one place per task, in the primary checkout:

- `apps/<key>/_private/runs/<id>/` for work on one app
- `_private/runs/<id>/` for work across apps

The [state helper](state.md) can create that folder. `local/` is for machine settings and temporary files, so keep results out of it.

Study folders contain full replies and file copies. Prepared workspaces stay in the system's temporary folder until you delete them.

## Remove

Delete the skill folders you do not want. Remove their links from this page, the skill name list and any remaining guides. Run `npm test` to find leftover references before staging the deletions.

To remove everything, delete `tools/improve/`, `examples/improve/`, `tests/improve*.test.mjs`, this page and the nine skill folders listed above. Nothing runs in the background or changes settings. If you copied a skill to a client folder, delete that copy too.

Keep `lib.mjs` while any tool remains. `climb.mjs` also needs `bench.mjs`. The improvement tools and review lab share `tools/command.mjs` and `tools/private-output.mjs`. The picker includes these files in either selection.

## Limits

- `verify` checks commands and files. Web pages and services need the project's own test tool behind the command.
- `bench` rejects wrong work and shows variation. It cannot name the cause of a difference.
- `evaluate` separates folders and hides labels. It does not isolate the agent from the rest of the machine, and personal client settings can affect both versions.
- `prune` compares words, not meaning.

## Sources

These are original implementations of ideas from:

- [pstack](https://github.com/cursor/plugins/tree/af458a9b16b38f5777f6961c27cd628910380dfa/pstack) by Lauren Tan, MIT license. Its [verification](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/create-verification-skill/SKILL.md), [maintenance](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/maintain-verification-skill/SKILL.md), [benchmark](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/benchmark-checklist/SKILL.md), [reflect](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/reflect/SKILL.md), [correct](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/correct/SKILL.md) and [recall](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/recall/SKILL.md) skills, and its [evaluation](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/poteto-mode/playbooks/eval.md) and [hillclimb](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/poteto-mode/playbooks/hillclimb.md) playbooks.
- [Brainmaxxing](https://github.com/poteto/brainmaxxing/tree/ec4d8e43dee639d6f5d94aed3ca16af7b298ecfc) by Lauren Tan, MIT license, for reflecting on a session, finding patterns across sessions and pruning notes.
- [verification-skill-example](https://github.com/poteto/verification-skill-example/tree/d5abe70d0d8c671672b6cef4069363f26c488feb), for organizing checks around what people do.

The main differences: these versions work without a particular client, replay known defects, reject incomplete work before comparing speed, keep a hidden key for guidance studies and leave notes unchanged until someone reviews them.
