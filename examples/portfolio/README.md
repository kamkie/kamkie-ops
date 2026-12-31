# Three exercises for choosing a workflow

Use these synthetic cases from the home root with Node 20 or later. They run in memory. The examples exercise behaviors and evidence decisions. To compare actual reviewers, use the same brief below in each session and record their findings separately.

```sh
node examples/portfolio/try.mjs
node --test tests/portfolio.test.mjs
```

## 1. Which response should win?

Give each participant this brief and [the implementation](folders.mjs). Reveal the test results after collecting the predictions.

> Folder loads may complete out of order. The selected folder should show the latest selection's result, even if a previous request fails. Compare the arrival and folder policies. Find the smallest case where each fails, propose a repair and identify a case your repair still needs to pass. Use the same three requests in the implementation. Return the order of completions and the expected and actual view.

Choose a way to run the comparison.

| Option | First pass | Challenge | Integration |
| --- | --- | --- | --- |
| Manual | Trace the displayed rows on paper after each reply | Change one reply to an error | Check the prediction with the replay command |
| Built-in review | Review the candidate diff using the usual client | Replay reported findings and one missed case | Keep a focused check for each confirmed defect |
| One family | Use separate sessions with the brief, one examining state changes and one testing orderings | Exchange counterexamples after both return | One owner checks the preferred policy and reports disagreements |
| Cross-family | Give the same candidate and brief to two families independently | Ask each to try the other's smallest counterexample | Compare observations, then review the combined change on its actual revision |

A solo second pass still helps when separate reviewers are unavailable. Record which route ran and apply the project's own review rules. Compare routes by confirmed distinct failures found, false alarms and time to a usable example.

```sh
node --input-type=module -e "import { replay } from './examples/portfolio/folders.mjs'; for (const p of ['arrival','folder','request']) console.log(p,replay(p,[2,3,1],[1]))"
```

Requests 1 and 3 both select A. Reply 3 succeeds, then the first A fails. Arrival and folder policies show Retry. The request policy retains new A. Across the six success orders the wrong final view counts are 4, 3 and 0 respectively. The [tests](../../tests/portfolio.test.mjs) also check every intermediate view for each of eight error combinations. This small model leaves actual browser scheduling and transport cancellation to project tests.

## 2. Which update repaired the package?

Use [the inventory fixture](evidence.mjs). A fictional notice covers parser 1.0. Compare updating the direct package with rebuilding after upgrading the importer too. Use [routine upgrades](../../skills/upgrade-dependencies/SKILL.md) for compatibility and [alert remediation](../../skills/remediate-dependency-alert/SKILL.md) for the residual finding.

```sh
node --input-type=module -e "import { fixed, packageReport } from './examples/portfolio/evidence.mjs'; console.log(packageReport({inventory:fixed,complete:true,artifact:'b3',scan:{artifact:'b3',result:'clear'},running:['b3','b2']}))"
```

The direct update leaves importer/parser affected. The rebuilt inventory and matching scan clear the example, yet the running copies differ. Replace b2 with b3 and check the rollout state. Then remove the completeness flag and explain why inventory coverage remains unknown. The fixture takes explicit package lists and a single exact version. Use the actual advisory and package tooling for a project.

## 3. What can the next owner reuse?

Hand this checkpoint to another reader.

> Deliver inclusive exports through review. Reader B passed review against release 1. Month-end replay paired reader B with writer A. Writer C has now arrived. The reader review covers the diff against the target. Replay covers the writer, reader and fixture. Which observation comes next?

```sh
node --input-type=module -e "import { snapshot, reconcile } from './examples/portfolio/evidence.mjs'; const pass={inputs:snapshot,result:'pass'}; console.log(reconcile({...snapshot,writer:'writer-C'},{review:pass,replay:pass}))"
```

Keep the review and repeat the replay on C. Now change the rule to exclusive. Both receipts become stale because both depended on inclusive behavior. If the project review also covered the specific writer pairing, include writer in its inputs and change the expected result. The example compares supplied facts. The owner still verifies those facts in the actual worktree and delivery service.

[Choose another workflow](../../docs/options/portfolio.md)
