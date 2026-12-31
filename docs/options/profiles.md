# Choose what a project sees

**Try the project first.** Open the [standalone starter](../../templates/project-starter/README.md) and run `node --test templates/project-starter/report.test.mjs` from this checkout with Node.js 20+. The example checks the last day of a report. A person can follow it with the three starter files alone.

## Try a selection

From this checkout, preview the file list and SHA-256 hashes. Export into a fresh sibling directory whose parent exists. The preview and export print the same receipt for the same source bytes.

```sh
node tools/profiles/index.mjs preview --client codex --profile team
node tools/profiles/index.mjs export ../day-team --client codex --profile team
node tools/profiles/index.mjs check ../day-team
node --test ../day-team/report.test.mjs
```

Open `../day-team/AGENTS.md`. A contributor should be able to explain why February 1 is excluded even when the shared home is unavailable. Try changing the end comparison as described in the exported README.

## Choose a layer

| Profile | Material in the client instructions after the project introduction |
| --- | --- |
| `project` (default) | Project guidance alone, plus the optional home reference in pointer mode |
| `team` | [Core](../../profiles/core.md) and [handoff](../../profiles/team.md) |
| `personal` | Core and [public writing preferences](../../profiles/preferences.md) |
| `context` | Core and one task focus selected by `--context` [planning](../../profiles/context/planning.md), [review](../../profiles/context/review.md) or [delivery](../../profiles/context/delivery.md) |

Use `--layout starter` (default) for a runnable example. For an existing project, try `overlay` to omit Day Log, or `skills` for selected portable entries alone. Each export creates a new directory. Compare the resulting files with the project's own instructions before merging the relevant parts.

```sh
node tools/profiles/index.mjs export ../review-kit --layout overlay --client claude --profile context --context review --skills grill-me-with-docs
node tools/profiles/index.mjs export ../writing-kit --layout overlay --client claude --profile personal --mode portable
node tools/profiles/index.mjs export ../skill-kit --layout skills --client codex --mode portable --skills grill-me-with-docs
```

- **Pointer** (default) names the shared home and lists selected skill paths there. See [Connect a project](../../templates/project.md) for a local checkout lookup. Reading a pointer depends on access to the home.
- **Portable** copies the selected `skills/<slug>/SKILL.md` files and leaves out the home paragraph. Supply several names with commas. Check each entry for references to other resources. For a dependent skill, use pointer mode or bring its referenced files separately.
- **Client** selects one project layout. The [exporter](../../tools/profiles/index.mjs) reads the starter, selected public layers and named entries. It leaves installed clients, private settings and hooks alone.

| `--client` | Instructions | Portable skill directory |
| --- | --- | --- |
| `manual` (default) | `WORKFLOW.md` | `skills/` |
| `codex` | `AGENTS.md` | `.agents/skills/` |
| `claude` | `CLAUDE.md` | `.claude/skills/` |
| `copilot` | `.github/copilot-instructions.md` | `.github/skills/` |
| `gemini` | `GEMINI.md` | `.gemini/skills/` |

## Change or remove a selection

Avoid copying a whole client home into a project. That can share account settings and unrelated automation. Prefer a fresh export with one selected skill. Open the entry and check which file a new session actually reads. The receipt measures bytes, while discovery depends on the client and its settings.

Run `check` against the previous export before upgrading. Exit 0 means the managed files match its `profile.json`, 1 lists edits and missing files, and 2 signals an invalid request or unreadable input. The check ignores additional files and uses the local receipt as its baseline. It cannot authenticate the publisher or detect changed upstream sources. Line ending conversions can change hashes.

Export the next selection to a sibling folder and compare with `git diff --no-index ../day-team ../day-next` (exit 1 for differences). Keep local edits when reconciling changes. Switch back by reopening the previous folder. For an adopted overlay, revert its patch or remove just the added entries and references. A failed write may leave a partial folder. The exporter writes the receipt last.

The [earlier isolated exports](https://github.com/kamkie/agent-customizations/pull/284) and [receipt checks](https://github.com/kamkie/agent-customizations/pull/286) informed this project-level alternative. See the [public contribution guide](../../PRIVACY.md) before sharing examples.
