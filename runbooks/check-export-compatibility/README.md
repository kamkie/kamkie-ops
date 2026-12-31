# Check export compatibility

The Day Log maintainer wants the last day of an inclusive report to survive an upgrade. Use [days.json](days.json), two writers and two readers. The script supplies fictional versions. For a project test, select the oldest supported reader, the previous writer and both candidates. Use disposable profiles because importing twice can create duplicates.

## By hand

1. Load A on January 30, B on January 31 and C on February 1, all in 2026. Export January 30 through 31 with each writer. Inspect the files for exactly A and B. C reveals an overlong range.
2. Open each file in each reader with a fresh profile. Mark each cell with the actual IDs. This example shows a failure.

   | File | On disk | Old reader | New reader |
   | --- | --- | --- | --- |
   | Old writer | A B | A B | A B |
   | New writer | A B | A | A B |

3. Repeat for January 30 alone. Expect just A throughout. If old to old fails, resolve the baseline first. A loss on disk points upstream of the reader. In this example the new format and old parser disagree. Compare their date conventions.
4. Restore the starting profile and repeat with the previous writer. Record revisions, ranges and actual IDs in the same task. Turn the first failing cell into a project regression test.

## With Node 20+

Run from the checkout root. The first command checks eight rows. Each subsequent fault exits 1.

```sh
node runbooks/check-export-compatibility/run.mjs
node runbooks/check-export-compatibility/run.mjs reader
node runbooks/check-export-compatibility/run.mjs writer
node runbooks/check-export-compatibility/run.mjs baseline
```

For actual project results, fill a private copy of [observations.json](observations.json) with outputs from the same synthetic case. The outer version identifies the writer. Inside it, `old` and `new` identify readers. This command checks the supplied sample. Substitute your path to check the captured IDs. Order is immaterial, duplicates fail.

```sh
node runbooks/check-export-compatibility/run.mjs replay runbooks/check-export-compatibility/observations.json
```

A new-to-new smoke test is useful for a first launch. In the table it misses the one client that loses data.
