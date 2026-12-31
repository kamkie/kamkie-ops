# What a report's dates mean

Several apps can share a rule that belongs to none of them. In this fictional example, Day Log Writer and Day Log Reader both need to agree on which days a report covers.

**A report includes both its first and its last day.** A report for January 30 to 31 contains entries from both days and nothing from February 1.

| Side | What it must do |
| --- | --- |
| Writer | Include every entry dated on the last day, up to midnight in the diary's time zone. |
| Reader | Treat the end date in the file as part of the report. |

If one side changes its reading of the end date, the last day can disappear even though each side passes its own tests. [Check export compatibility](../runbooks/check-export-compatibility/README.md) compares old and new versions of both.

Used by [Day Log](../apps/day-log/README.md).
