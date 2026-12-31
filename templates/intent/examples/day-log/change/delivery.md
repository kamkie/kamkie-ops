# Delivery · Tags in the export

**Owner** Export maintainer · **Updated** 2026-03-02

This records whether the result meets the [intent](intent.md). The review, release and feedback are invented. The test results come from the included example.

## Build and test

The change is in [day-log.mjs](../day-log.mjs).

| Check | Result |
| --- | --- |
| Normal export, compared with the text from before the change | Identical |
| Export with tags, imported into Day Log 2 | A returns with `work` and `travel`, B with no tags |
| Export with tags, imported into Day Log 1.x | Refused with "Unsupported columns: id, date, text, tags" |
| A tag that contains a space | The export stops and names the entry |

**Not tested.** The export dialog, because the example has no user interface. In a real project the person who owns the dialog would check it.

## Review

| Finding | What happened |
| --- | --- |
| Going back would leave files with tags unreadable | The [plan](plan.md#risks-and-way-back) now keeps the new import |
| Should tags use commas? | Kept spaces. The [spec](spec.md#decisions) gives the reason. |

## Release

Version 2.0 on 2026-03-02. A normal export of January 30–31 opened in 1.x. An export with tags opened in a spreadsheet and showed `work travel` beside A. Going back was tried on a test copy, where a file with tags still opened.

## Feedback

Planned for 2026-04-01. Ask the people who requested this whether they still retype tags. If most still do, find out why before adding more export options.
