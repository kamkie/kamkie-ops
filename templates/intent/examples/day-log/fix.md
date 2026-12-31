# An export includes its last day again

**Failure.** Export January 30–31 from entries A on January 30, B on January 31 and C on February 1. The file contains only A.

**Expected.** A and B. The [project intent](INTENT.md) promises every entry in the chosen range, and the [glossary](glossary.md) says the range includes both ends.

**Still works.** C stays out.

**Cause and fix.** The [old filter](before-fix.mjs) kept dates before the end date. The [new one](day-log.mjs) also keeps the end date.

**Checked.** `node --test tests/design-day-log.test.mjs` shows that the old code returns A and the new code returns A and B. Neither returns C. Entries store a date without a time, so time zones were not part of this check.
