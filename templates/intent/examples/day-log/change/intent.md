# Sort exported entries by tag

**Status** Accepted · **Decided by** Product owner · **Updated** 2026-02-10

## Who needs it and why

Mira tags entries with words like `work` and `garden`. To see how much of January went to work, she exports the month and types the tags into the spreadsheet again.

## Example

Export January 30–31 with tags. Entry A has `work` and `travel`, and B has none. The spreadsheet shows `work travel` beside A and an empty cell beside B.

## Limits

**Must stay the same.** A normal export can still be imported by Day Log 1.x.

**Not included.** Exporting only entries with a certain tag. A spreadsheet can already filter them.

## How we will know it helped

A month after release, ask the people who requested this whether they still retype tags.

## Assumptions and open questions

Tags are single words, because the app creates them that way. If that changes, the separator has to change too. No open questions.

Next, [describe the behavior](spec.md).
