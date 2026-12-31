# Choose a workflow for one task

Start with the project's own instructions, commands and review process. Each link below opens a standalone skill. Read it directly, point an agent to its path, or copy that one skill directory into your project's skill location. Replace the worked case with a local example. To opt out, drop the pointer or remove the selected copy after saving any local edits. No installation is needed for the examples.

Try the [three exercises](../../examples/portfolio/README.md) with Node 20 or later from this home.

```sh
node examples/portfolio/try.mjs
node --test tests/portfolio.test.mjs
```

**For a small fix**, use [fix-regression](../../skills/fix-regression/SKILL.md) and your usual review. **For a contested design**, run [scatter-gather-refine](../../skills/scatter-gather-refine/SKILL.md) with the [same challenge for each participant](../../examples/portfolio/README.md). **For a transfer**, pair [handoff-work](../../skills/handoff-work/SKILL.md) with [resume-work](../../skills/resume-work/SKILL.md).

Keep one record for each task. In this home the primary checkout holds app runs in `apps/<key>/_private/runs/<id>/` and cross-app runs in `_private/runs/<id>/`. App context lives in `apps/<key>/_private/context.md`. Code changes belong in the active worktree. A standalone project can use its existing task record.

### Understand and decide

- [Explain one trip through the code](../../skills/trace-behavior/SKILL.md)
- [Find the consumers a change could break](../../skills/map-impact/SKILL.md)
- [Draft a feature from a user decision](../../skills/write-feature-brief/SKILL.md)
- [Split a feature into independently checkable changes](../../skills/slice-work/SKILL.md)
- [Settle a design choice with two small trials](../../skills/compare-prototypes/SKILL.md)
- [Review a boundary and record the trade-off](../../skills/review-architecture/SKILL.md)
- [Route a report to the right owner](../../skills/triage-report/SKILL.md)

### Implement and diagnose

- [Turn a symptom into a failing example](../../skills/reproduce-bug/SKILL.md)
- [Repair a regression at its source](../../skills/fix-regression/SKILL.md)
- [Grow behavior one failing test at a time](../../skills/test-first/SKILL.md)
- [Deliver a thin feature end to end](../../skills/build-feature/SKILL.md)
- [Simplify a diff without losing behavior](../../skills/deslop/SKILL.md)
- [Move a rule behind a smaller interface](../../skills/refactor-module/SKILL.md)
- [Locate a slow or stuck operation](../../skills/diagnose-runtime/SKILL.md)
- [Speed up a measured path](../../skills/improve-performance/SKILL.md)
- [Check visual and interaction parity](../../skills/compare-ui/SKILL.md)

### Upgrade and retire

- [Upgrade a compatible group](../../skills/upgrade-dependencies/SKILL.md)
- [Trace an alert to the shipped copy](../../skills/remediate-dependency-alert/SKILL.md)
- [Move a framework in reversible steps](../../skills/migrate-framework/SKILL.md)
- [Exercise both sides of a contract](../../skills/verify-contract/SKILL.md)
- [Retire a feature with its consumers accounted for](../../skills/decommission/SKILL.md)

### Review and deliver

- [Review the behavior at risk](../../skills/review-change/SKILL.md)
- [Explain the change to its next reader](../../skills/explain-change/SKILL.md)
- [Take a change to its requested destination](../../skills/ship-change/SKILL.md)
- [Follow checks through failure or completion](../../skills/watch-ci/SKILL.md)
- [Recheck a queue after each integration](../../skills/merge-ready/SKILL.md)
- [Verify release and recovery](../../skills/verify-rollout/SKILL.md)
- [Inventory worktrees before cleanup](../../skills/inspect-worktrees/SKILL.md)

### Coordinate and resume

- [Compare independent approaches and integrate the strongest evidence](../../skills/scatter-gather-refine/SKILL.md)
- [Pause or transfer work with a verified next step](../../skills/handoff-work/SKILL.md)
- [Resume from current evidence](../../skills/resume-work/SKILL.md)
- [Drive a multi-change plan to a defined endpoint](../../skills/run-campaign/SKILL.md)

## Sources of ideas

These original exercises and skills draw on [pstack's task routing and review options](https://github.com/cursor/plugins/tree/main/pstack), [Cursor Team Kit cleanup](https://github.com/cursor/plugins/blob/main/cursor-team-kit/skills/deslop/SKILL.md), [Matt Pocock's small engineering skills](https://github.com/mattpocock/skills), [BDK's staged delivery](https://github.com/broneq/bdk) and earlier proposals for [short workflows](https://github.com/kamkie/agent-customizations/pull/273), [full records](https://github.com/kamkie/agent-customizations/pull/280), [dependency and cleanup cases](https://github.com/kamkie/agent-customizations/pull/274) and [operational evidence](https://github.com/kamkie/agent-customizations/pull/287). For dependency reports see [npm explain](https://docs.npmjs.com/cli/v11/commands/npm-explain/) and [Gradle dependency reports](https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html).
