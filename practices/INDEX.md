<!-- Generated from cards/ by tools/practices/practices.mjs build. Edit a card, then rebuild. -->

# All practice cards

96 cards: 10 keep, 19 adapt, 58 reject, 9 defer.

[What we turn down](REJECTED.md) · [How to use and prune](README.md)

### Workflows

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [A bot that closes quiet issues](cards/workflows/auto-close-stale-issues.md) | Reject | Review old issues in small batches and close each with a reason | Recommendation |
| [Automate the whole procedure in one go](cards/workflows/automate-the-whole-procedure-first.md) | Adapt | Start with a script that only prints each step, then automate one step at a time | Recommendation |
| [A full planning pack for every change](cards/workflows/full-plan-for-every-change.md) | Reject | Match the paperwork to what could go wrong and who has to act on it | Owner |
| [Carry one example from request to release](cards/workflows/one-example-end-to-end.md) | Keep | Name one example in the request and replay it in the test, the review and after release | Owner |
| [Start everything at once so nobody waits](cards/workflows/parallel-everything.md) | Reject | Set a small limit on unfinished work and finish before starting | Recommendation |
| [Reproduce the failure before changing code](cards/workflows/reproduce-before-fixing.md) | Keep | Make it fail on demand, save that input, then fix it | Recommendation |

### Development

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [Require commit type prefixes such as feat and fix](cards/development/commit-type-prefixes.md) | Adapt | Use prefixes only where a release tool reads them, and always write the reason | Recommendation |
| [Extract shared code at the second copy](cards/development/early-shared-abstraction.md) | Reject | Keep the copies until you can name the rule they share | Recommendation |
| [Store the last moment of a period as its end](cards/development/inclusive-end-dates.md) | Reject | Store the start and the first moment after the period, and compare with less-than | Recommendation |
| [Keep the feature on its own branch until it is finished](cards/development/long-lived-branches.md) | Reject | Merge small, harmless steps and turn the feature on last | Recommendation |
| [Clean up the file while fixing the bug](cards/development/mixed-cleanup-and-behavior.md) | Reject | Put the cleanup in its own commit or pull request | Recommendation |
| [Leave old feature flags in place, just in case](cards/development/permanent-feature-flags.md) | Reject | Give every temporary flag an owner and a removal date when you add it | Recommendation |
| [Rewrite the old system from scratch](cards/development/rewrite-from-scratch.md) | Reject | Replace one user-visible slice at a time and keep the old path until the new one is proven | Recommendation |
| [Catch the error and carry on with a default](cards/development/swallow-the-error.md) | Reject | Handle errors you can name and let the others stop the operation | Recommendation |
| [Install a package for every small task](cards/development/tiny-dependency-for-everything.md) | Adapt | Write trivial code yourself and use a package where correctness is hard | Recommendation |
| [Install every update the day it appears](cards/development/update-on-release-day.md) | Adapt | Wait a few days for routine updates and take security fixes straight away | Recommendation |

### Verification

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [Contract tests between every pair of services](cards/verification/contract-tests.md) | Adapt | Use them where you know every consumer and the provider will run the check | Recommendation |
| [A coverage percentage as the quality gate](cards/verification/coverage-target.md) | Reject | Read the uncovered lines in a change and add the check that would catch a real failure | Recommendation |
| [The command exited with zero, so it worked](cards/verification/exit-code-means-success.md) | Reject | Check the thing the command was supposed to produce | Recommendation |
| [Wait three seconds, then check](cards/verification/fixed-sleep-in-tests.md) | Reject | Wait for the event or text that shows the work is done | Recommendation |
| [Write a formal model of the design](cards/verification/formal-model.md) | Defer | Start with a table of who can do what, in which order, and test the worst row | Recommendation |
| [Mock another system and call the integration tested](cards/verification/mock-the-boundary.md) | Reject | Test your logic with a fake, and test the assumption against the real thing | Recommendation |
| [Generate test inputs instead of choosing them](cards/verification/property-based-tests.md) | Adapt | Use them for round trips, ordering and money, beside a few named examples | Recommendation |
| [Watch every new check fail once](cards/verification/prove-the-check-can-fail.md) | Keep | Break the behavior on purpose, see red, restore it, see green | Recommendation |
| [Retry failing tests until they pass](cards/verification/retry-until-green.md) | Reject | Report a pass after a retry as its own result and give it an owner | Recommendation |
| [It took 1.9 seconds instead of 2.3, so it is faster](cards/verification/single-benchmark-run.md) | Reject | Alternate old and new several times and report the spread | Recommendation |
| [Snapshot every page and accept the updates](cards/verification/snapshot-everything.md) | Reject | Assert the few facts that matter and keep snapshots small enough to read | Recommendation |

### Architecture

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [Choose technology you already know how to repair](cards/architecture/boring-technology.md) | Keep | Name the one thing worth a new tool and keep everything else familiar | Recommendation |
| [Run every project from one central checkout](cards/architecture/central-checkout.md) | Reject | Keep build, tests and release rules in each project and link to shared guides | Owner |
| [Run the new code beside the old and compare](cards/architecture/compare-old-and-new-paths.md) | Adapt | Compare read-only results on real traffic and explain each difference | Recommendation |
| [Write a decision record for every choice](cards/architecture/decision-records.md) | Adapt | Record choices that are costly to reverse, with the option you turned down | Recommendation |
| [Diagram the system down to the classes](cards/architecture/diagram-every-level.md) | Adapt | Draw who uses the system and what its main parts are, then stop | Recommendation |
| [Save to the database, then send the message](cards/architecture/dual-write.md) | Reject | Save the message in the same transaction and send it afterwards | Recommendation |
| [Store every event instead of the current state](cards/architecture/event-sourcing-by-default.md) | Defer | Keep ordinary tables and add a history table where people ask what happened | Recommendation |
| [Rely on the message arriving exactly once](cards/architecture/exactly-once-delivery.md) | Reject | Allow repeats and make the second one harmless | Recommendation |
| [Change a shared format in three steps](cards/architecture/expand-then-contract.md) | Keep | Add the new form, move everyone over, then remove the old one | Recommendation |
| [A developer portal for a handful of projects](cards/architecture/generated-catalog-platform.md) | Defer | Keep one Markdown table and add data when a second reader needs it | Recommendation |
| [Start with microservices so it can scale](cards/architecture/microservices-from-the-start.md) | Reject | Start with one deployable app with clear modules inside | Recommendation |
| [Accept any input and guess what it meant](cards/architecture/tolerant-reader-without-limit.md) | Reject | Accept what the format allows and explain what is wrong with the rest | Recommendation |
| [Turn input into a trusted value once, at the edge](cards/architecture/typed-boundary.md) | Keep | Convert raw input into a type that cannot hold an invalid value | Recommendation |
| [It is only a minor version, so nothing can break](cards/architecture/version-number-as-proof.md) | Reject | Run your own example against the new version | Recommendation |

### Process

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [Send every change to an approval board](cards/process/approval-board.md) | Reject | Review each change close to the code and let automation block known dangers | Recommendation |
| [Ban releases on Fridays and before holidays](cards/process/deploy-freeze.md) | Reject | Make any release small and quick to reverse, then let people judge the timing | Recommendation |
| [Discuss a design in writing before building it](cards/process/design-document-for-substantial-change.md) | Adapt | Write one when others must adapt or the choice is hard to reverse | Recommendation |
| [Rank people by commits, tickets or points](cards/process/individual-output-metrics.md) | Reject | Measure how the system flows and ask people what slows them down | Recommendation |
| [A merge queue for the main branch](cards/process/merge-queue.md) | Defer | Require an up-to-date branch and add a queue when waiting starts to hurt | Recommendation |
| [Run it as a pilot and see how it goes](cards/process/permanent-pilot.md) | Reject | Name the result that would make you stop, then compare with the old way | Recommendation |
| [Root cause, human error](cards/process/root-cause-human-error.md) | Reject | Ask what made the mistake easy and what let it reach users | Recommendation |
| [One reviewable idea per pull request](cards/process/small-reviewable-changes.md) | Keep | Split by idea, and show the order when changes depend on each other | Recommendation |
| [Give an experiment an end before it starts](cards/process/time-boxed-bet.md) | Keep | Write the time limit and the question first, and stop by default | Recommendation |

### Agents

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [Accept the agent's summary as the result](cards/agents/agent-says-done.md) | Reject | Look at the changed behavior or at raw output you can check | Recommendation |
| [Let the agent write the code and the only test for it](cards/agents/agent-writes-its-own-proof.md) | Reject | Fix the expected result before the code exists, from outside the agent | Recommendation |
| [Let the agent remember lessons by itself](cards/agents/automatic-memory.md) | Defer | Save a lesson only after it recurs, in a file people review | Recommendation |
| [Give the agent all the files, just in case](cards/agents/everything-in-context.md) | Reject | Start with the question and the owning files, and let the agent look up the rest | Recommendation |
| [Ask contributors to install global agent settings first](cards/agents/global-install-as-prerequisite.md) | Reject | Make the project work alone and offer shared settings as an extra | Owner |
| [Put everything in one big agent instruction file](cards/agents/huge-instruction-file.md) | Reject | Keep commands and unusual rules, and link to the rest | Recommendation |
| [Split every task among several agents](cards/agents/multi-agent-by-default.md) | Reject | Use one agent for connected work and several for independent questions | Recommendation |
| [Have a different model review the work](cards/agents/opposite-model-review.md) | Adapt | Treat each finding as a claim to test, and let a person do it when only one model is available | Recommendation |
| [Tell the agent not to leak secrets](cards/agents/prompt-as-security-boundary.md) | Reject | Remove one of private data, untrusted text or a way to send data out | Recommendation |
| [Build the workflow around one AI vendor](cards/agents/required-vendor.md) | Reject | Write procedures a person can follow, and let any agent help | Owner |
| [Agents make us faster, everyone can feel it](cards/agents/trust-the-feeling-of-speed.md) | Reject | Time a few real tasks from request to accepted result | Recommendation |
| [Ship generated code without reading it](cards/agents/unread-generated-code.md) | Adapt | Decide first whether the code will be deleted or maintained | Recommendation |
| [Install a popular skill or plugin directly](cards/agents/unreviewed-skill.md) | Reject | Read it, pin the version you read and copy only the part you need | Recommendation |

### Privacy

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [Remove the leaked key with a new commit](cards/privacy/delete-instead-of-revoke.md) | Reject | Revoke or replace the key first, then tidy the history if it is worth it | Owner |
| [It is in .gitignore, so it is private](cards/privacy/ignored-folder-as-vault.md) | Reject | Use an ignored folder for convenience and a secret store for secrets | Recommendation |
| [Keep a permanent cloud key in the CI settings](cards/privacy/long-lived-cloud-key.md) | Reject | Let each job request a key that expires in minutes | Recommendation |
| [Copy production data into the test environment](cards/privacy/production-data-in-tests.md) | Reject | Generate small data with the awkward shapes you found in production | Recommendation |
| [Attach the whole log so nothing is missing](cards/privacy/raw-logs-in-reports.md) | Reject | Share the few lines that show the problem and say how to get them | Recommendation |
| [Publish a real case with the names removed](cards/privacy/sanitized-private-case.md) | Reject | Write a new small case that triggers the same behavior | Owner |
| [Pass the password as a command argument](cards/privacy/secret-in-command-line.md) | Reject | Let the program read it from a secret store, a protected file or standard input | Recommendation |
| [The secret scanner passed, so it is safe to publish](cards/privacy/secret-scanner-as-guarantee.md) | Adapt | Run one before each push and still read the change as a stranger | Recommendation |
| [Use a third-party CI action by its version tag](cards/privacy/unpinned-ci-action.md) | Reject | Pin the full commit and let a bot propose updates | Recommendation |

### Worktrees

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [Run git clean -fdx to get a fresh start](cards/worktrees/clean-to-reset.md) | Reject | Preview first, or use a new worktree when you need a clean copy | Recommendation |
| [Copy ignored files into every new worktree](cards/worktrees/copy-secrets-into-worktrees.md) | Adapt | Read private files from the primary checkout and copy only named harmless ones | Recommendation |
| [Take the parent of the shared Git folder as the main checkout](cards/worktrees/guess-the-primary-checkout.md) | Adapt | Use it as a candidate, check it, and accept an explicit setting first | Recommendation |
| [Let each developer configure line endings](cards/worktrees/line-endings-per-machine.md) | Reject | Put the rule in .gitattributes and test a fresh clone | Recommendation |
| [Mirror private notes in a second folder tree](cards/worktrees/mirrored-private-folders.md) | Reject | Keep an app's private notes beside the app, and work across apps in one shared run folder | Owner |
| [A worktree for each agent, so they cannot collide](cards/worktrees/one-worktree-per-agent.md) | Adapt | Give each worktree its own port and data as well | Recommendation |
| [Force-push after a rebase](cards/worktrees/plain-force-push.md) | Adapt | Name the commit you expect to replace | Recommendation |
| [Remove a worktree as soon as its branch is merged](cards/worktrees/remove-worktree-with-evidence.md) | Adapt | List the ignored files first, move what matters, then remove it | Recommendation |
| [Stash the changes and switch tasks](cards/worktrees/stash-as-parking.md) | Reject | Commit to your own branch, or use a worktree for the second task | Recommendation |
| [Replace Git commands with Jujutsu](cards/worktrees/switch-to-jujutsu.md) | Defer | Try it alone in one clone and keep shared instructions in plain Git | Recommendation |
| [Use Windows Git and WSL Git on the same clone](cards/worktrees/two-systems-one-clone.md) | Reject | Let one system's Git manage a clone and give the other its own clone | Recommendation |

### Operations

| Practice | Verdict | What to do | Decided by |
| --- | --- | --- | --- |
| [Alert on everything that looks unusual](cards/operations/alert-on-every-cause.md) | Reject | Wake someone only when users are affected and there is something to do | Recommendation |
| [The average response time is fine](cards/operations/average-latency.md) | Reject | Show the slowest 1% beside the middle, with the number of requests | Recommendation |
| [Inject failures into production](cards/operations/break-production-on-purpose.md) | Defer | Stop one part in a test copy and see whether anyone would notice | Recommendation |
| [It is only configuration, so release it everywhere](cards/operations/config-change-everywhere-at-once.md) | Reject | Send it through the same small first step as code | Recommendation |
| [Every script starts with a dry run](cards/operations/dry-run-by-default.md) | Adapt | Print the exact targets first and apply that same plan | Recommendation |
| [Deploy the image tagged latest](cards/operations/floating-versions.md) | Reject | Deploy the exact digest you tested | Recommendation |
| [Release to a few before everyone](cards/operations/gradual-rollout.md) | Keep | Choose the group, the signal and the waiting time before you start | Recommendation |
| [Make every build identical byte for byte](cards/operations/reproducible-builds.md) | Defer | Record the source revision and digest, and build once for all environments | Recommendation |
| [If the call fails, try again straight away](cards/operations/retry-immediately.md) | Reject | Wait longer each time, add randomness and stop after a few attempts | Recommendation |
| [Keep the procedure and each execution apart](cards/operations/runbook-and-run-record.md) | Keep | Write the method in a runbook and what happened in a dated run record | Recommendation |
| [Set formal reliability targets and error budgets](cards/operations/service-level-targets.md) | Defer | Write one sentence about what users must be able to do and check it | Recommendation |
| [We have backups](cards/operations/untested-backup.md) | Reject | Restore one on a schedule, look for a known record and note the time it took | Recommendation |
| [If it fails, we will roll back](cards/operations/untested-rollback.md) | Reject | Rehearse the way back with data written by the new version | Recommendation |
