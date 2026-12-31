# Group events for a workload

An operator wants to know whether a repeated warning affected multiple units. Start with [events.json](events.json) or one time window of events from a single cluster. Each sample row represents one observation with its resolved workload owner. Use stable owner IDs when a name could have been reused.

## By hand

1. Keep only the sample namespace and batch owner. The other namespace also has a batch, and sample has a web workload emitting the same warning.
2. Group by reason. Count observations and distinct units separately. Take the earliest and latest times, even when input is out of order.
3. BackOff has two observations across job-a and job-b from 12:01 to 12:03 UTC. Started has one at 12:04 for job-b. Check job-a directly before declaring recovery. Record scope, window and unresolved units. Nothing changes on the target.

## With Node 20+

Run from the checkout root. The second command selects the other namespace. The third exits 1 for an empty selection. Check scope, collection and retention before interpreting missing evidence.

```sh
node runbooks/group-workload-events/run.mjs
node runbooks/group-workload-events/run.mjs other batch
node runbooks/group-workload-events/run.mjs sample missing
```

Supply a JSON path after namespace and owner to use another snapshot. Use UTC times like `2026-01-31T12:01:00Z`. The script counts rows. A preaggregated event row may represent many occurrences. Grouping by reason alone is useful for a fleet overview but would combine four BackOff rows here.

The grouping exercise takes inspiration from [kstack events](https://github.com/kubetail-org/kstack#events).
