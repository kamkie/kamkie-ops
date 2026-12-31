# Restore missing entries from a snapshot

The entry for January 31 is gone from Day Log, and yesterday's snapshot still has it. Put it back without losing what was written since.

The example files are [current.json](current.json) and [snapshot.json](snapshot.json). You can follow the steps by hand or use Node.js 20 or later.

## By hand

1. Compare the entry IDs in both files. B is only in the snapshot. C is only in the current file because it was written later.
2. Compare the entries that appear in both. A matches. If the text differed, stop and ask its author which version to keep.
3. Ask whether B was deleted on purpose. A snapshot cannot tell you.
4. Copy the current file, add B to the copy and check that it now holds A, B and C.
5. Replace the app's file only after that check. Keep the old file until the app opens correctly.

## With the script

Run from the root of this home. The first command only shows the plan.

```sh
node apps/day-log/runbooks/restore-snapshot/run.mjs
node apps/day-log/runbooks/restore-snapshot/run.mjs --out restored.json
```

Expect `Restore: B` and `Keep: A, C`. The second command writes a new file and leaves both inputs alone. It refuses to overwrite an existing file. Delete `restored.json` when you have looked at it.

Now try a case that must stop. In [edited.json](edited.json), someone changed A after the snapshot.

```sh
node apps/day-log/runbooks/restore-snapshot/run.mjs --current apps/day-log/runbooks/restore-snapshot/edited.json --snapshot apps/day-log/runbooks/restore-snapshot/snapshot.json
```

It names A, exits with code 1 and writes nothing. To use your own files, pass both `--current` and `--snapshot`. The script stops if you give only one, so your entries never mix with the example ones.

## Stop if

- **Nothing is missing.** The entry is still stored, so the export lost it. [Check the export](../../../../runbooks/check-export-compatibility/README.md) instead.
- **The same entry has two versions.** Choosing one is the author's decision.

To undo, go back to the file you kept in step 5.

[Day Log](../../README.md)
