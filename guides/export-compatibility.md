# Check export compatibility

A file can open successfully and still lose data. Compare what a reader recovers with what the user meant to export.

## Pick an example that can fail

Suppose a report includes both ends of a date range. Export March 30 through March 31 with one entry on each day. The reader should show both entries exactly once. Keep a second report from a period that already works as a control.

Find the oldest supported reader in the project's compatibility policy. Record its version, the candidate reader and the writer revisions. Use the project's own commands to produce and open the files.

## Change one side at a time

| File | Reader | Question |
| --- | --- | --- |
| Previous export | Previous reader | Can we reproduce the baseline? |
| New export | Previous reader | Will existing clients keep the last day? |
| Previous export | New reader | Can an upgraded client still read saved reports? |
| New export | New reader | Do the two new versions work together? |

If the last day disappears, inspect the serialized entries before opening the file. A missing entry there points to the writer or its input. If both entries are present, compare the readers' interpretation of the end date. Two new versions can agree on a changed convention while a supported older client loses data.

## Show the result

Here is a fictional review note for a failed check.

> Writer B exported two entries. Reader A showed March 30 only. Reader B showed both days. The file still contained both entries. Both readers opened writer A's report correctly, and the control stayed unchanged. Next, check how reader A interprets the new end date.

Use the actual versions and observed results in your review. If a reader was unavailable, identify the untested pairing so the next person knows exactly what to run.

[Catalog](../CATALOG.md)
