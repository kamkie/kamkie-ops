# Plan · Tags in the export

**Status** Done · **Owner** Developer · **Updated** 2026-02-20

This plan delivers the behavior in the [spec](spec.md).

## Steps

`node --test tests/design-day-log.test.mjs` runs all the checks.

| Step | Check |
| --- | --- |
| 1. Record what a normal export contains today | The test compares the whole file, so any added column or changed line ending fails |
| 2. Let Day Log 2 import both formats | Files with and without tags return the right entries |
| 3. Add the choice to the export | The intent's example shows `work travel` for A and an empty cell for B |
| 4. Try a file with tags in Day Log 1.x | The import refuses it and names the columns |

The import comes before the export, so no version can write a file that it can't read.

## Risks and way back

Someone could send a file with tags to a person who uses 1.x. The error names the columns, and exporting again without tags fixes it.

To undo the release, remove the choice from the export and keep the new import. Files that already contain tags will still open.

## Changes to this plan

The first version removed the whole feature when going back. Review showed that this would leave people with files they couldn't open, so the import now stays.

Next, [record the delivery](delivery.md).
