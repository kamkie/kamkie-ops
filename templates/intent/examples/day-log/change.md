# Sort exported entries by tag

**Status** Released, waiting for feedback · **Owner** Day Log maintainer · **Updated** 2026-03-02

*The release details are invented. The code and test results come from the included example.*

## Intent

Mira tags entries with words like `work` and `garden`. To see how much of January went to work, she exports the month and types the tags into the spreadsheet again.

**Example.** Export January 30–31 with tags. Entry A has `work` and `travel`, and B has none. The spreadsheet shows `work travel` beside A and an empty cell beside B.

**Must stay the same.** A normal export can still be imported by Day Log 1.x.

**Not included.** Exporting only entries with a certain tag. A spreadsheet can already filter them.

**Assumptions and open questions.** Tags are single words, because the app creates them that way. If that changes, the separator has to change too. No open questions.

## Spec

| Given | When | Then |
| --- | --- | --- |
| Entries with and without tags | Export without selecting tags | The file has `id,date,text`, exactly as before |
| The same entries | Export with tags | A fourth column, `tags`, holds the tags separated by spaces |
| An entry whose tag contains a space | Export with tags | The export stops and names the entry. No file is produced. |
| A file with tags | Import into Day Log 2 | The tags come back |
| A file with tags | Import into Day Log 1.x | The import refuses the file and names the columns |

**Decision.** Tags are left out unless the person selects them for that export. Always adding them would be simpler, but Day Log 1.x would reject every new export and private tags could be shared by accident. Reconsider when Day Log 1.x is no longer supported and people no longer share exports.

## Plan

1. Test that a normal export stays identical, byte for byte.
2. Let Day Log 2 import both formats. Check a file of each kind.
3. Add the choice to the export. Check the example, an empty tag list and a tag with a space.

**Risk and way back.** Someone could send a file with tags to a person who uses 1.x. The error names the columns, and exporting again without tags fixes it. To undo the release, remove the choice and keep the new import, so files that already contain tags still open.

## Build and test

`node --test tests/design-day-log.test.mjs` passes. It covers every row of the table above, plus text with commas, quotes and line breaks. The export dialog isn't part of the example, so it is untested.

## Review

A reviewer asked what happens to files with tags if the feature is withdrawn. The plan now keeps the new import in that case.

## Release

Version 2.0 on 2026-03-02. A normal export of January 30–31 opened in 1.x. An export with tags opened in a spreadsheet and showed `work travel` beside A.

## Feedback

On 2026-04-01, ask the people who requested this whether they still retype tags. If most still do, find out why before adding more export options.
