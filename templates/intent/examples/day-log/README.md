# Day Log, a worked example

Day Log is a fictional app for keeping a short diary. It exports entries as CSV and can import them again. The people, versions and release notes here are invented. The [code](day-log.mjs) and its [tests](../../../../tests/design-day-log.test.mjs) are real and small.

| Situation | Read |
| --- | --- |
| What is the app for? | [Project intent](INTENT.md) |
| An export loses its last day | [Fix note](fix.md), with the [code before the fix](before-fix.mjs) |
| People want tags in the export, and one person delivers it | [The change in one file](change.md) |
| The same change with separate owners | [Intent](change/intent.md) → [spec](change/spec.md) → [plan](change/plan.md) → [delivery](change/delivery.md) |
| Two people mean different things by "date" | [Glossary](glossary.md) |
| Someone asks why tags aren't always exported | [Decision record](decisions/0001-export-tags-on-request.md) |
| The tag decisions took more than one session | [Interview record](interview.json), made with the [resumable workflow](../../../../workflows/resumable/README.md) |

Run the example from the root of the home:

```sh
node --test tests/design-day-log.test.mjs
```

The one-file and four-file versions describe the same change so you can compare them. A real project would keep one.

[Templates](../../README.md)
