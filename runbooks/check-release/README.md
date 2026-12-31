# Check a release against its evidence

The release owner wants to tell a tested build from a verified rollout. Bring the planned target, previous and candidate build IDs, check results, recovery rehearsal and observed state. The [example](release.json) uses sample-west. The comparison reads a snapshot and cannot deploy or roll back a build.

## By hand

1. Before rollout, match both compatibility and install results to build-18. Confirm a successful rehearsal returning from build-18 to build-17 with the same data format. If the path is uncertain, resolve it with the maintainer before relying on it.
2. After rollout, read the running build on sample-west. Repeat the affected behavior and an unchanged control there. For an export change, compare the month-end and one-day reports. Record their outcomes with the build and time.
3. On a mismatch, distinguish a wrong target or old observation from a regression. If a rollback is needed, follow the project's recovery procedure, accounting for writes since the release. Repeat step 2 expecting build-17. Preserve both observations in the task record.

## With Node 20+

From the checkout root, check the candidate evidence and then the observed state. The third command exits 1 because the fixture still shows build-18.

```sh
node runbooks/check-release/run.mjs before
node runbooks/check-release/run.mjs after
node runbooks/check-release/run.mjs restored
```

Add the path of a completed copy of `release.json` after the phase. To exercise successful recovery, set the observed build to build-17 in a copy. The restored check retains the original candidate checks and reports any missing evidence separately in `gaps`. Adapt the two named checks to the owning project's release policy.

A green build is useful for selecting a candidate. It can coexist with an old build still serving requests.
