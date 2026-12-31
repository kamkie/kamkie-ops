# Choose skills by name

[Codex CLI 0.176.0 and later](https://developers.openai.com/codex/skills/) starts with names and locations by default. Keep the required description for the picker. Put the task in the name so someone can choose it without opening the skill.

For example, use `design-interview` to challenge assumptions before drafting, `draft-intent` for a first written goal and `write-spec` for detailed acceptance cases. Use `review-diff` for working changes or a published proposal. Use `simplify-diff` when you want cleanup. The standard review in your client remains a useful first pass.

## Look up an earlier name

These earlier labels help with searches and migration. Only the current names are triggers in this collection. If you copied an earlier version, reconcile local edits, update the directory and front matter together, then check saved selections and project references. Keep the previous copy outside skill discovery until you have tested its replacement.

| Earlier label | Current skill |
| --- | --- |
| `benchmark-checklist` | [audit-benchmark](../../skills/audit-benchmark/SKILL.md) |
| `build-feature` | [add-feature](../../skills/add-feature/SKILL.md) |
| `correct` | [prevent-mistakes](../../skills/prevent-mistakes/SKILL.md) |
| `create-verification-skill` | [create-app-check](../../skills/create-app-check/SKILL.md) |
| `decommission` | [retire-feature](../../skills/retire-feature/SKILL.md) |
| `deslop` | [simplify-diff](../../skills/simplify-diff/SKILL.md) |
| `evaluate-guidance` | [eval-instructions](../../skills/eval-instructions/SKILL.md) |
| `explain-change` | [explain-diff](../../skills/explain-diff/SKILL.md) |
| `grill-me-with-docs` | [design-interview](../../skills/design-interview/SKILL.md) |
| `hillclimb` | [tune-metric](../../skills/tune-metric/SKILL.md) |
| `inspect-worktrees` | [audit-worktrees](../../skills/audit-worktrees/SKILL.md) |
| `maintain-verification-skill` | [update-app-check](../../skills/update-app-check/SKILL.md) |
| `map-impact` | [assess-impact](../../skills/assess-impact/SKILL.md) |
| `merge-ready` | [merge-queue](../../skills/merge-queue/SKILL.md) |
| `prune-notes` | [prune-rules](../../skills/prune-rules/SKILL.md) |
| `recall` | [recap-work](../../skills/recap-work/SKILL.md) |
| `reflect` | [capture-lesson](../../skills/capture-lesson/SKILL.md) |
| `remediate-dependency-alert` | [fix-dep-alert](../../skills/fix-dep-alert/SKILL.md) |
| `review-change` | [review-diff](../../skills/review-diff/SKILL.md) |
| `run-campaign` | [coordinate-prs](../../skills/coordinate-prs/SKILL.md) |
| `shape-intent` | [draft-intent](../../skills/draft-intent/SKILL.md) |
| `slice-work` | [split-tasks](../../skills/split-tasks/SKILL.md) |
| `trace-behavior` | [trace-code](../../skills/trace-code/SKILL.md) |
| `triage-report` | [triage-issue](../../skills/triage-issue/SKILL.md) |
| `upgrade-dependencies` | [upgrade-deps](../../skills/upgrade-deps/SKILL.md) |
| `verify-contract` | [check-compatibility](../../skills/check-compatibility/SKILL.md) |
| `write-feature-brief` | [write-spec](../../skills/write-spec/SKILL.md) |

## Test discovery with names alone

From the home root, run these two commands separately with Node 20 or later.

```sh
node tools/skill-names.mjs
node tools/skill-names.mjs local/answers.txt
```

1. Give the first command's output to a fresh reader. Keep the answer key in the script out of the exercise. The prompts include English and Polish requests, similar tasks and unrelated requests.
2. Save their numbered choices in `local/answers.txt`, one per line such as `1 none`. Run the second command with the same skill selection. It reports disagreements and returns a nonzero exit code for a mismatch or incomplete response.
3. Review each disagreement. If two names promise the same job, clarify the distinction or combine them. For a rename, keep the same requests, change the expected label in the script and repeat with a fresh reader. Compare both missed tasks and false selections.
4. For a new skill add an ordinary request and a nearby case that should choose another skill or `none`. For a removed skill its requests drop out automatically. Revisit those cases when another skill takes over its job.

This exercise measures name recognition. To test actual activation, try an ordinary request in a fresh client session with the selected skills available, and inspect which file the client opened. Record the client version, available skills and result separately.

[Workflow selection](portfolio.md)
