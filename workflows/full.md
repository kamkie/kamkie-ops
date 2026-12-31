# Full path from intent to feedback

Carry one example through the whole change. Whoever joins later can use it to check whether the result still matches the need.

| Stage | Question it answers | Leaves behind | Go back when |
| --- | --- | --- | --- |
| **Intent** | Who needs what, and why now? | The outcome, one example, limits and non-goals | The need turns out to be different |
| **Spec** | What exactly should people and other systems see? | Rules and examples, including errors and compatibility | A rule can't satisfy the example |
| **Plan** | In what order can we build and release it safely? | Steps with a check for each, risks and a way back | A step shows that the approach doesn't work |
| **Build** | Does the smallest useful part work? | Code and tests, with the plan kept up to date | The code needs behavior the spec doesn't describe |
| **Test** | Does the example work, and do older promises still hold? | Commands, versions and results, including what wasn't tested | A result contradicts the spec |
| **Review** | Would someone else reach the same conclusion? | Findings and what happened to each one | A finding changes the behavior or the risk |
| **Release** | Did the intended version reach users, and does the example work there? | Version, time, result and how to go back | The released result differs from the tested one |
| **Feedback** | Did it help the person in the intent? | An observation, and a decision to keep, change or remove it | The outcome didn't improve |

Build and test usually alternate in small steps. You can enter at any stage. If an accepted spec already exists, link to it and start with the plan.

When you go back, correct the earlier document first. Then check what depended on it. A changed spec rule can affect the plan, a test and the release note.

## Keep it in one file

This suits a change that one person or a small team decides and delivers. Every stage is a section of one page, so there is one place to look and one thing to update.

```sh
node workflows/copy.mjs change ../day-log/docs/changes/export-tags.md
```

[Template](../templates/intent/change.md) · [Filled-in example](../templates/intent/examples/day-log/change.md)

## Split it between owners

This suits a change where different people accept the need, the behavior and the build, or where the stages happen weeks apart. Each file has its own owner and can be reviewed alone. The cost is keeping four files consistent.

```sh
node workflows/copy.mjs change-files ../day-log/docs/changes/export-tags
```

[Templates](../templates/intent/change/intent.md) · [Filled-in example](../templates/intent/examples/day-log/change/intent.md)

Start with the intent. Write the spec once the intent is accepted, and the plan once the spec is stable enough to build. Delete the files you don't use.

If you start with one file and it gets crowded, move the section that needs its own owner to a new file and leave a link behind.

## Supporting documents

- **[Glossary](../templates/intent/glossary.md)** when a word means different things to different people and the difference changes behavior.
- **[Decision record](../templates/intent/decision.md)** when the choice is costly to reverse, had a real alternative and would puzzle a later reader. For anything smaller, a paragraph in the spec is enough.
- **[Resumable interview](resumable/README.md)** when settling the intent or spec takes more than one session.

## Keep private material out

Test logs, customer examples and interview notes often contain private details. Put the conclusion and an invented example in the tracked document. In an engineering home, keep the originals in ignored storage in the primary checkout, at `apps/<key>/_private/runs/<id>/` for one app or `_private/runs/<id>/` for work across apps. See [what belongs in a public contribution](../PRIVACY.md).

[All paths](README.md)
