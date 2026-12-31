# From an idea to a change people can check

These options help you decide what a change should achieve and carry that through to release. Each works alone, with one agent or by hand. Delete what you don't use.

## Try one in a few minutes

Open a project and give your agent one of these requests. Adjust the path if this home isn't next to the project.

> Read `../kamkie-ops/skills/shape-intent/SKILL.md` and use it here. Draft an intent for the last feature request. Leave files unchanged.

> Read `../kamkie-ops/skills/grill-me-with-docs/SKILL.md` and use it here. Challenge my plan for the next feature. Advice only.

To see finished documents first, open the [Day Log example](../../templates/intent/examples/day-log/README.md).

## Choose

**How should the intent be worked out?**

| Option | Difference | Default |
| --- | --- | --- |
| [Shape intent](../../skills/shape-intent/SKILL.md) | Gives you a draft to correct and asks little | Start here for a clear request |
| [Grill me with docs](../../skills/grill-me-with-docs/SKILL.md) | Questions the plan first, then updates the docs | Use when the direction is uncertain |
| [Resumable interview](../../workflows/resumable/README.md) | Adds a private record and a check of the final decisions | Off. Add it when you want a saved record between sessions |

**How much should you write?**

| Option | Difference | Default |
| --- | --- | --- |
| [Short path](../../workflows/short.md) | Failing example, fix, test and review note | Start here for a fix |
| [Full path, one file](../../workflows/full.md#keep-it-in-one-file) | All stages on one page | Start here for a larger change |
| [Full path, separate files](../../workflows/full.md#split-it-between-owners) | Intent, spec, plan and delivery each have an owner | Use when different people accept them |

**What else is worth keeping?** A [project intent](../../templates/intent/project-intent.md) helps most projects. Add a [glossary](../../templates/intent/glossary.md) or a [decision record](../../templates/intent/decision.md) when a real misunderstanding or a costly choice calls for one.

## Good and bad practice

Both notes below describe the same request. The first gives a developer an instruction. The second lets anyone judge the result.

**Avoid**

> Add a tags column to the export. It should be fast, user-friendly and backwards compatible. Approved in the interview.

**Prefer**

> Mira can sort January's entries by tag in a spreadsheet without typing the tags again. When she selects tags, the file shows `work travel` beside entry A. A normal export stays exactly as it was, because Day Log 1.x refuses a fourth column.

"Backwards compatible" sounds settled, but a column added to every export would break the older import. The second note says which version matters and how to see that it still works. The [Day Log test](../../tests/design-day-log.test.mjs) checks both exports.

| Avoid | Prefer | Why |
| --- | --- | --- |
| "Which columns does the old version accept?" as a question to the owner | Read the import code, then ask whether tags should be optional | The owner's time goes to choices only they can make |
| Asking where the tags checkbox goes before deciding whether tags are optional | Ask the first question, then the one that depends on it | One answer can make the other question irrelevant |
| Adding the new decision below the old one | Replace the old wording and check the examples that relied on it | A reader who finds both can't tell which is current |
| "Tests pass" | "An export with tags returns A with `work` and `travel`. The export dialog wasn't tested." | The reader sees what was shown and what is still unknown |

## What we left out, and when to look again

| Not the default | Why | Look again when |
| --- | --- | --- |
| Every stage for every change | A fix with a failing test already explains itself. Four documents would need updating with it. | Fixes keep coming back because people disagreed about the expected result |
| Questioning until every branch is covered | Late questions often concern details that are cheap to change | Work is redone because an important assumption was never raised |
| A glossary and decision records in every new project | Empty files suggest answers that nobody has given | The same misunderstanding or settled argument comes up a second time |
| Fixed approval steps | Projects differ in who decides, and a status field alone proves nothing | A project's own rules require sign-off. Add it to that project's copy. |
| Interview records in version control | Answers can contain names and private reasons. The decision and its reason go in the docs. | The record is invented, or everyone quoted agreed to publish it |
| A complete toolkit such as BDK, Spec Kit or OpenSpec | Each brings its own commands and file layout to learn and maintain | Several people run the full path often and spend real time keeping its files in step |

These are judgments about small projects, not measured results. If one doesn't fit yours, change the row and note what you saw.

## Keep one

**Templates.** Copy a file into your project and edit it there. The project owns it from then on.

```sh
node workflows/copy.mjs change ../my-project/docs/changes/my-change.md
```

**Skills.** You can keep pointing to the file in this home. To make a skill available by name in one project, copy its folder.

```sh
# Claude Code
node workflows/copy.mjs grill-me-with-docs ../my-project/.claude/skills/grill-me-with-docs
# Codex
node workflows/copy.mjs grill-me-with-docs ../my-project/.agents/skills/grill-me-with-docs
```

A copy doesn't update itself. Compare it with this home when you want newer wording. Change the examples and questions to fit your work. In Claude Code, a personal skill with the same name [takes precedence](https://code.claude.com/docs/en/skills) over the project's copy.

## Remove one

In a project, delete the copied file or skill folder. In this home, delete the option and its row in this page and in the [workflow list](../../workflows/README.md). `node --test tests/design.test.mjs` then lists any links that still point to it.

| To remove | Delete |
| --- | --- |
| A skill | Its folder under `skills/` and its line in `workflows/copy.mjs` |
| The resumable interview | `workflows/resumable/`, `templates/intent/interview.md`, the Day Log `interview.json`, its line in `workflows/copy.mjs` and `tests/design-interview.test.mjs` |
| The one-file or separate-file version | `change.md` or `change/` under `templates/intent/`, the matching Day Log example and its line in `workflows/copy.mjs` |
| The copy command | `workflows/copy.mjs` and `tests/design-copy.test.mjs`. Copy files by hand instead. |

If you remove the separate-file version, point the Day Log interview record at another document or remove it too.

## Where the ideas come from

The text and code here are original. These sources shaped them.

- Matt Pocock's [grill-with-docs](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/grill-with-docs/SKILL.md), [grilling](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/grilling/SKILL.md) and [domain-modeling](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/domain-modeling/SKILL.md) for questions in dependency order and for sparing use of glossaries and decision records.
- Przemysław Broniszewski's [BDK](https://github.com/broneq/bdk/tree/3496b1acc9a499b68527e97c2f1a5b3c2f724ac2) for answers that survive an interruption and are compared with the final design.
- Anthropic's [AI-native SDLC playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) for stages that each leave something for the next one.
- Michael Nygard's [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions) for short decision records.

If you want a complete toolkit with its own commands and conventions, look at [GitHub Spec Kit](https://github.com/github/spec-kit), [OpenSpec](https://github.com/Fission-AI/OpenSpec) or BDK. They were not tested with these files.
