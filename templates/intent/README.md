# Intent templates

Copy the smallest one that answers the next person's questions. Replace the prompts in italics and delete sections that have nothing to say.

| Copy | When | Day Log example |
| --- | --- | --- |
| [fix.md](fix.md) | Expected behavior is agreed and something breaks it | [A missing last day](examples/day-log/fix.md) |
| [project-intent.md](project-intent.md) | People can't tell what belongs in the project | [What Day Log is for](examples/day-log/INTENT.md) |
| [change.md](change.md) | One owner takes a larger change from need to feedback | [Export tags in one file](examples/day-log/change.md) |
| [change/](change/intent.md) | Different people own the intent, spec, plan and delivery | [The same change in four files](examples/day-log/change/intent.md) |
| [glossary.md](glossary.md) | One word causes different behavior in different heads | [Entry date and export range](examples/day-log/glossary.md) |
| [decision.md](decision.md) | A costly choice had a real alternative and will puzzle someone later | [Tags are opt-in](examples/day-log/decisions/0001-export-tags-on-request.md) |
| [interview.md](interview.md) | An interview continues in another session and you want plain notes | [A record made with the script](examples/day-log/interview.json) |

`change.md` and `change/` are alternatives. Pick one per change.

`node workflows/copy.mjs`, run from the home, lists the names to use with the [copy command](../../workflows/README.md#copy-a-starting-file). It never overwrites a file.

To connect a project to this home, see [project.md](../project.md). [Choose a workflow](../../workflows/README.md)
