# Rehearse cleanup and recovery

A data maintainer wants to remove expired rows while keeping held rows intact. Use the three fictional records in [rows.json](rows.json). The only changes here are to a working copy in memory or on paper. Real cleanup can lose data and needs the project's own restore path and treatment of concurrent writes.

## By hand

1. Copy the three rows including their flags. Keep the original as the starting snapshot. Select expired rows without a hold. Expect A alone. If C appears, correct the filter before applying it.
2. Cross out A on the working copy. Compare B and C field by field against the snapshot.
3. Repeat with a fault. Clear the hold on C. Both attempts leave two records, but this attempt lost a protection. Mark verification failed.
4. Restore all three records from the original after each attempt. Compare every field. If restoration differs, retain the original and the discrepancy for the data owner. Retire the disposable copy separately after recording recovery.

## With Node 20+

Run at the checkout root. Preview prints the selection. Apply verifies and restores. Fail exits 1 even though recovery succeeds. Look for `restored A,B,C` in both mutation runs.

```sh
node runbooks/rehearse-recovery/run.mjs
node runbooks/rehearse-recovery/run.mjs apply
node runbooks/rehearse-recovery/run.mjs fail
```

A count is useful for estimating the operation's size. It misses the cleared hold. For a storage drill, repeat the comparison against a disposable restore using the project's actual backup tooling and record elapsed time and the recovery point.
