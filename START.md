# Try one change in five minutes

Imagine the last day disappears from a Day Log export. Is the writer dropping it, or does an older reader skip it? Start in a Git clone of this home. The commands use Node.js 20+ and its built-in modules.

## Find the missing day

1. Open [Day Log](apps/day-log/README.md) to find the two sides. If you already have a project, use its compatibility promise to pick the oldest supported reader.
2. [Compare the pairs by hand](guides/export-compatibility.md), or run the fictional [export check](runbooks/check-export-compatibility/README.md) from the root of this checkout.

```sh
node runbooks/check-export-compatibility/run.mjs
node runbooks/check-export-compatibility/run.mjs reader
```

The first command passes. The second deliberately exits with code 1. Find the month-end row for the new writer and old reader. A and B reached the file, but only A came back. The control still passes. Try `writer` in place of `reader` and see where B first disappears.

Bring the smallest useful result back to your project. For example, “The old reader lost January 31 when the new writer supplied both dates. Add a regression test for that pairing.” Use [the catalog](CATALOG.md) for a different task.

## Keep a smaller set

By hand, copy just the [project paragraph](templates/project.md#let-a-session-find-this-home) and link the guide you use. To compare options side by side, run `node tools/picker/index.mjs`, open the printed HTML page and choose **Download kit**. Check [rejected ideas](practices/REJECTED.md) for what went wrong and what to try instead.

At the command line, preview the choices and copy the starter into a new folder in your primary checkout.

```sh
node tools/picker/index.mjs --list --search export
node -e "require('node:fs').mkdirSync('local', {recursive:true})"
node tools/picker/index.mjs --preset starter --copy local/trial
```

Use a fresh destination each time. Delete unwanted files in your copy or redo the selection with the [picker](docs/options/picker.md). The original checkout stays available for running commands and recovering files. A selection can still point to other guides here.

Want a project-specific layout? Try a self-contained [design interview](skills/design-interview/SKILL.md) in a fresh directory under the same `local/` folder.

```sh
node tools/profiles/index.mjs export local/interview --layout skills --client codex --mode portable --skills design-interview
node tools/profiles/index.mjs check local/interview
```

Look for empty `missing` and `modified` lists. The receipt covers the exported files. For entries that call a shared tool or runbook, use a [profile with pointers](docs/options/profiles.md) to keep those references available.

## Compare reviews

Run `node review-lab/lab.mjs check` to reproduce five defects and three controls without calling a model. Use the [review lab](docs/options/review-lab.md) to compare your built-in review with a focused alternative. The fixture check alone measures no reviewer.

## Leave a handoff

Record which pairing failed, what you observed and which test to add next. The [handoff guide](skills/handoff-work/SKILL.md) includes a worked example.

For a single fix, the regression test and a review note may suffice. For a longer investigation, follow the [run record guide](docs/options/state.md). In the primary checkout, keep app context in `apps/<key>/_private/context.md` and the task in `apps/<key>/_private/runs/<id>/`. A task spanning apps has one home at `_private/runs/<id>/`. Machine overrides and scratch work go in `local/`. Run code and edit tracked files in your active worktree.

## Remove a trial

Keep edits you want to reuse. Then remove the trial copies you created in `local/trial` and `local/interview`. A saved selection can recreate the files from the original checkout. If you adopted files in a project, review the project diff and revert the adoption commit there.

## Check a contribution

Run `npm test` or `node tools/verify.mjs` from the root. Both run the tracked tests, including local Markdown link checks. Stage new files first so Git can see them. Follow the [privacy checklist](PRIVACY.md) before sharing examples or results.

Checks run locally by default. To run the same suite on multiple operating systems in your fork, use the [optional GitHub Actions recipe](recipes/delivery/README.md#verify-this-home).
