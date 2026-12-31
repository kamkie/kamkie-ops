# Diagnose a missing worker

The service operator sees zero ready workers. Before changing capacity, compare the intended deployment with an observation from the same target. Use [runtime.json](runtime.json) for the exercise. A live diagnosis needs the app's runtime plan, a target binding and read access to current status.

## By hand

1. From the active checkout, identify the app, environment and expected count. In the sample, test has storage only and stage expects one worker. A database entry by itself says nothing about workers.
2. Read the primary checkout's optional `apps/<key>/_private/context.md` and the target mapping where the project keeps it. Distinguish an empty new clone from inaccessible state. If the binding is unknown, record an unresolved target. Another environment's mapping can't establish this target.
3. Match a timestamped ready count and revision to the resolved target. Check recency against your incident window. In the sample test-store is healthy at zero. Stage-jobs is one short. With two observations, select the relevant instant before comparing.
4. For a shortfall inspect desired replicas, rollout status and recent events. Record the observed revision and time with the count. Recheck after the owning project restores service. The diagnosis itself changes nothing.

## With Node 20+

Run from the checkout root. Expect storage only, shortfall and unknown expectation. The last two return 1.

```sh
node runbooks/diagnose-missing-worker/run.mjs
node runbooks/diagnose-missing-worker/run.mjs stage
node runbooks/diagnose-missing-worker/run.mjs unknown
```

Pass a private snapshot path after the environment to compare your own observations. Delete the stage binding in a copy to exercise `unresolved target`. The script reads just the snapshot, so check the sampling window yourself. Counting all workers is useful for capacity planning but can hide a missing worker in a single environment.
