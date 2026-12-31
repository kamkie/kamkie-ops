# Check a release against its evidence

The release owner wants to tell a tested build from a verified rollout. Bring the planned target, previous and candidate build IDs, check results, recovery rehearsal and observed state. The [example](release.json) uses sample-west. The comparison reads a snapshot and cannot deploy or roll back a build.

## By hand

1. At the start of the baseline check, record the UTC time. Observe build-17 on sample-west and run the smoke test and control. Before rollout, match both compatibility and install results to build-18. Confirm a successful rehearsal returning from build-18 to build-17 with the same data format. If the path is uncertain, resolve it with the maintainer before relying on it.
2. Record the rollout start. After rollout, read the running build on sample-west. Repeat the affected behavior and an unchanged control there. For an export change, compare the month-end and one-day reports. Record their outcomes with the build and time.
3. On a mismatch, distinguish a wrong target or old observation from a regression. If a rollback is needed, follow the project's recovery procedure, accounting for writes since the release. Record the rollback start and repeat step 2 expecting build-17. An earlier build-17 observation cannot demonstrate recovery. Preserve both observations in the task record.

## With Node 20+

Run from the checkout root. The fixture shows build-18 at 12:15 UTC. It passes only the second command. The first and third exit 1 because the build and observation time belong to the rollout.

```sh
node runbooks/check-release/run.mjs before
node runbooks/check-release/run.mjs after
node runbooks/check-release/run.mjs restored
```

Add the path of a completed copy of `release.json` after the phase. Enter UTC times in the example format. Set `phaseStarts.before` when baseline verification begins, `after` at rollout start and `restored` at rollback start. Omit future phases until they begin. Each `observation.at` must fall at or after the selected start and before the next recorded start. These are historical comparisons against the supplied timeline. Check the timeline against the deployment log.

For the sample baseline, change the observed build to build-17 and time to `2026-01-31T12:05:00Z`. The same snapshot fails recovery. To exercise successful recovery, use build-17 at `2026-01-31T12:31:00Z`. The restored check retains the original candidate checks and reports any missing evidence separately in `gaps`. Adapt the two named checks to the owning project's release policy.

A green build is useful for selecting a candidate. It can coexist with an old build still serving requests.
