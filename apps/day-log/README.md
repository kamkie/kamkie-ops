# Day Log

Day Log is a fictional diary app. Use it to try this layout, then delete it. One program writes an export and another reads it, so a missing day can have more than one cause.

Source: invented, so there is no repository to open
Also known as: `day_log` (its older spelling)

## Why did my last day disappear?

| What do you see? | Go to |
| --- | --- |
| The entry is still in the app but missing from the export | [Check export compatibility](../../runbooks/check-export-compatibility/README.md). It shows whether the writer or the reader lost it. |
| The entry is gone from the app too | [Restore missing entries from a snapshot](runbooks/restore-snapshot/README.md) |
| Two people disagree about which days a report covers | [What a report's dates mean](../../domains/reporting.md) |

## The two sides

- **Day Log Writer** saves entries and exports a date range.
- **Day Log Reader** opens an export, including one made by an older writer.

In a real app, link each side to its repository here. Leave supported versions, build commands and release rules in those repositories.

[Remove this example](../../docs/options/apps.md#remove-the-example) · [Catalog](../../CATALOG.md)
