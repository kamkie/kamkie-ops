# Choose one runbook

Start with the symptom. Each folder works independently. Read its README for a manual exercise, or use Node 20+ from the checkout root. The built-in examples use synthetic data, require no credentials and leave no run files. HTTP uses an ephemeral loopback port.

| Question | Procedure | Fault to try |
| --- | --- | --- |
| Who dropped the final day? | [Check export compatibility](../../runbooks/check-export-compatibility/README.md) | Old reader loses B |
| Why is the view stale? | [Replay an HTTP contract](../../runbooks/replay-http-contract/README.md) | Provider returns a stale validator |
| Does zero ready mean down? | [Diagnose a missing worker](../../runbooks/diagnose-missing-worker/README.md) | Remove a binding |
| Which units saw a warning? | [Group workload events](../../runbooks/group-workload-events/README.md) | Select an absent owner |
| Is the tested build running? | [Check a release](../../runbooks/check-release/README.md) | Check for rollback before it happened |
| Can we undo cleanup? | [Rehearse recovery](../../runbooks/rehearse-recovery/README.md) | Damage one retained field |

## Try a failure first

```sh
node runbooks/check-export-compatibility/run.mjs reader
node runbooks/check-export-compatibility/run.mjs
node --test tests/runbooks-check-export-compatibility.test.mjs
```

The first command exits 1. Find the row with both IDs exported and only A imported. The second command exercises a compatible pair of versions. The test checks the failure as well as the success.

All six commands return 0 for success, 1 for a finding or evidence gap and 2 for a usage error or unreadable input. For example, `node runbooks/check-export-compatibility/run.mjs raeder` returns 2. A missing timestamp in readable release evidence is a finding. A missing file or malformed JSON means the comparison could not run.

## Keep the parts you use

Copy a folder for a repeatable comparison, or start with the [manual template](../../templates/runbook/README.md) when judgment matters more than repetition. Keep procedures specific to an app in `apps/<key>/runbooks/<action>/`. Adapt the README commands and test paths when moving a folder. To retire a script, remove its command section, `run.mjs` and matching `tests/runbooks-<action>.test.mjs`. To retire a whole procedure, remove its folder, matching test and inbound links. Keep fixtures referenced by remaining manual steps.

Run code from the active worktree. If recording an attempt, keep one record in the primary checkout. Use `apps/<key>/_private/runs/<id>/` for one app, even across repositories, or `_private/runs/<id>/` for several apps. Verify the destination is ignored and untracked. Start one unique directory per task and append observations there. Keep the target, revisions, command or steps, timestamps, expected and actual results, recovery and next action together. Use the existing record when a diagnosis leads to a release check. Optional context lives in `apps/<key>/_private/context.md`.

## Sources

The action layout draws on [GitLab's service runbooks](https://gitlab.com/gitlab-com/runbooks/-/blob/3b4b0ef0b5b54cd6c36a8e8a279cd71e381967d4/docs/README.md). The choice to automate individual steps follows [Dan Slimmon's gradual automation example](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/) and [AWS guidance on runbooks](https://docs.aws.amazon.com/wellarchitected/2025-02-25/framework/ops_ready_to_support_use_runbooks.html).
