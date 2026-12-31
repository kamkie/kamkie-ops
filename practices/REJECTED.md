<!-- Generated from cards/ by tools/practices/practices.mjs build. Edit a card, then rebuild. -->

# What we turn down

Each idea here attracts people for a real reason. Open a card for the case where it goes wrong, a version that works and the sources. A recommendation stands until the owner confirms or changes it.

[Filter this list in a browser](browse.html#verdict=reject) after cloning · [All cards](INDEX.md) · [How to prune](README.md)

## Rejected (58)

### Workflows

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [A bot that closes quiet issues](cards/workflows/auto-close-stale-issues.md) | Silence shows that nobody answered, not that the problem is gone | Review old issues in small batches and close each with a reason | Abandoned pull requests, not issues, are hiding active ones. A reminder that a person can cancel may help. Watch whether contributors return. | Recommendation |
| [A full planning pack for every change](cards/workflows/full-plan-for-every-change.md) | A small fix gets buried under documents that repeat what the failing test already says | Match the paperwork to what could go wrong and who has to act on it | Small changes repeatedly cause incidents that a specific missing document would have prevented. Add that document only. | Owner |
| [Start everything at once so nobody waits](cards/workflows/parallel-everything.md) | Ten half-finished changes deliver nothing and go out of date together | Set a small limit on unfinished work and finish before starting | The tasks share no files, no reviewer and no release. Raise the limit and check whether finished work rises too. | Recommendation |

### Development

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Extract shared code at the second copy](cards/development/early-shared-abstraction.md) | Two similar pieces often change for different reasons | Keep the copies until you can name the rule they share | The copies encode one legal, financial or security rule. A single wrong copy would be a defect, so share it now. | Recommendation |
| [Store the last moment of a period as its end](cards/development/inclusive-end-dates.md) | There is always a gap after 23:59:59 | Store the start and the first moment after the period, and compare with less-than | You exchange data with a format that defines inclusive ends. Convert at that boundary and keep one convention inside. | Recommendation |
| [Keep the feature on its own branch until it is finished](cards/development/long-lived-branches.md) | The branch and the main line drift apart, and the conflict arrives at the end | Merge small, harmless steps and turn the feature on last | You maintain an old release that only receives fixes. That is a release branch, and it should not merge back wholesale. | Recommendation |
| [Clean up the file while fixing the bug](cards/development/mixed-cleanup-and-behavior.md) | The one line that changes behavior hides among 300 that do not | Put the cleanup in its own commit or pull request | The cleanup is a few lines and the fix is unreadable without it. Say so in the description. | Recommendation |
| [Leave old feature flags in place, just in case](cards/development/permanent-feature-flags.md) | Dead paths stay runnable long after people forget what they do | Give every temporary flag an owner and a removal date when you add it | The flag is a real product setting that customers choose. Then name it, document it and test both values. | Recommendation |
| [Rewrite the old system from scratch](cards/development/rewrite-from-scratch.md) | Old code holds years of small corrections that nobody listed | Replace one user-visible slice at a time and keep the old path until the new one is proven | The old system is small enough to describe with a complete set of examples, or its platform is about to disappear. | Recommendation |
| [Catch the error and carry on with a default](cards/development/swallow-the-error.md) | The program keeps running and now nobody knows its answer is wrong | Handle errors you can name and let the others stop the operation | The value is decoration, such as an avatar. Use the default and count how often it happens. | Recommendation |

### Verification

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [A coverage percentage as the quality gate](cards/verification/coverage-target.md) | People reach the number without checking the result | Read the uncovered lines in a change and add the check that would catch a real failure | A team inherits code with no idea which parts are tested. A temporary floor can stop it getting worse while they learn. | Recommendation |
| [The command exited with zero, so it worked](cards/verification/exit-code-means-success.md) | Many commands succeed at doing nothing | Check the thing the command was supposed to produce | The command's exit code is documented to cover exactly the result you need. A compiler is a fair example. | Recommendation |
| [Wait three seconds, then check](cards/verification/fixed-sleep-in-tests.md) | The wait is too short on a slow machine and wasted on a fast one | Wait for the event or text that shows the work is done | Time itself is what you are testing, such as a session that expires. Move a fake clock instead of waiting. | Recommendation |
| [Mock another system and call the integration tested](cards/verification/mock-the-boundary.md) | The mock repeats your assumption about the other side | Test your logic with a fake, and test the assumption against the real thing | The other side has no test environment. Use a recorded response, say so in the test name and check the first real call after release. | Recommendation |
| [Retry failing tests until they pass](cards/verification/retry-until-green.md) | A real defect that fails one time in three also turns green | Report a pass after a retry as its own result and give it an owner | The failure comes from an outside service you cannot control. Retry that call, not the whole test. | Recommendation |
| [It took 1.9 seconds instead of 2.3, so it is faster](cards/verification/single-benchmark-run.md) | One run measures the machine's mood as much as the change | Alternate old and new several times and report the spread | The difference is so large that no noise could explain it, such as 40 minutes against 2. Still check the output. | Recommendation |
| [Snapshot every page and accept the updates](cards/verification/snapshot-everything.md) | Nobody reads a 900-line diff, so the update command approves the bug | Assert the few facts that matter and keep snapshots small enough to read | The output is itself the product, such as generated code or a printed document, and someone compares it carefully. | Recommendation |

### Architecture

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Run every project from one central checkout](cards/architecture/central-checkout.md) | A project that needs the central copy cannot be fixed on its own | Keep build, tests and release rules in each project and link to shared guides | The projects always change and release together. Then they are one project and can share one repository. | Owner |
| [Save to the database, then send the message](cards/architecture/dual-write.md) | A crash between the two leaves them disagreeing forever | Save the message in the same transaction and send it afterwards | Losing the message does no harm, as with a page-view counter. | Recommendation |
| [Rely on the message arriving exactly once](cards/architecture/exactly-once-delivery.md) | After a lost reply, the sender cannot know whether the work was done | Allow repeats and make the second one harmless | The effect and the record of it live in one database transaction. Repeats are then impossible within that database only. | Recommendation |
| [Start with microservices so it can scale](cards/architecture/microservices-from-the-start.md) | You draw the borders when you know least about them | Start with one deployable app with clear modules inside | Separate teams already wait for each other's releases, and the border has stayed still for months. | Recommendation |
| [Accept any input and guess what it meant](cards/architecture/tolerant-reader-without-limit.md) | Guesses become an unwritten format that you must support forever | Accept what the format allows and explain what is wrong with the rest | You read old files that nobody can correct. Convert them once with a separate tool that lists every guess. | Recommendation |
| [It is only a minor version, so nothing can break](cards/architecture/version-number-as-proof.md) | The number states what the author intended, not what your code relies on | Run your own example against the new version | The dependency is used in one place that your tests exercise completely. | Recommendation |

### Process

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Send every change to an approval board](cards/process/approval-board.md) | People far from the code approve the form, and changes pile up while they wait | Review each change close to the code and let automation block known dangers | A law or a contract requires a separate approver. Meet it with a reviewer in the pull request where the rule allows. | Recommendation |
| [Ban releases on Fridays and before holidays](cards/process/deploy-freeze.md) | The held changes go out together on Monday, larger and harder to undo | Make any release small and quick to reverse, then let people judge the timing | Nobody is available to respond, or a one-off event such as a big sale makes any failure far more expensive. Freeze for that period only. | Recommendation |
| [Rank people by commits, tickets or points](cards/process/individual-output-metrics.md) | The number improves and the work gets worse | Measure how the system flows and ask people what slows them down | Never for ranking. A count can still answer a narrow question, such as how many reviews one person carries. | Recommendation |
| [Run it as a pilot and see how it goes](cards/process/permanent-pilot.md) | A pilot with no question can neither succeed nor fail | Name the result that would make you stop, then compare with the old way | You are not deciding, just learning a tool alone. Then call it practice. | Recommendation |
| [Root cause, human error](cards/process/root-cause-human-error.md) | The next person will meet the same trap | Ask what made the mistake easy and what let it reach users | Someone acted with intent to harm. That goes to a different process, and the open door still needs closing. | Recommendation |

### Agents

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Accept the agent's summary as the result](cards/agents/agent-says-done.md) | A confident summary reads the same whether the work is finished or not | Look at the changed behavior or at raw output you can check | The result is trivial to see, such as a corrected typo in the diff in front of you. | Recommendation |
| [Let the agent write the code and the only test for it](cards/agents/agent-writes-its-own-proof.md) | The same misunderstanding ends up in both | Fix the expected result before the code exists, from outside the agent | The test compares against an independent answer, such as a published standard or the old implementation. | Recommendation |
| [Give the agent all the files, just in case](cards/agents/everything-in-context.md) | Extra text makes the important part easier to miss | Start with the question and the owning files, and let the agent look up the rest | The task is to compare or search the whole set, such as finding every use of a field. Ask for a list with locations and check a few. | Recommendation |
| [Ask contributors to install global agent settings first](cards/agents/global-install-as-prerequisite.md) | A fresh clone then behaves differently on every machine | Make the project work alone and offer shared settings as an extra | The setting is personal, such as tone or language. Then it belongs in the home folder and not in the project. | Owner |
| [Put everything in one big agent instruction file](cards/agents/huge-instruction-file.md) | The two rules that matter compete with a tour of the folders | Keep commands and unusual rules, and link to the rest | You measure real tasks with and without a longer section and it helps. | Recommendation |
| [Split every task among several agents](cards/agents/multi-agent-by-default.md) | Each agent makes small decisions the others never see | Use one agent for connected work and several for independent questions | The parts share no decisions, or a written interface with a test already separates them. | Recommendation |
| [Tell the agent not to leak secrets](cards/agents/prompt-as-security-boundary.md) | Text from a web page can also tell it what to do | Remove one of private data, untrusted text or a way to send data out | There is no point at which a prompt alone is enough. Keep prompts for guidance and permissions for safety. | Recommendation |
| [Build the workflow around one AI vendor](cards/agents/required-vendor.md) | A price change, an outage or a colleague's preference stops the work | Write procedures a person can follow, and let any agent help | A feature exists in one tool only and is worth having. Add it as an optional shortcut beside the manual path. | Owner |
| [Agents make us faster, everyone can feel it](cards/agents/trust-the-feeling-of-speed.md) | People in a careful study felt faster while being slower | Time a few real tasks from request to accepted result | The study below is from early 2025 with experienced developers in their own repositories. Newer tools and other work may differ, which is a reason to measure your own. | Recommendation |
| [Install a popular skill or plugin directly](cards/agents/unreviewed-skill.md) | It is code and instructions running with your access | Read it, pin the version you read and copy only the part you need | The publisher is one you already trust with the same access, and updates are pinned. | Recommendation |

### Privacy

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Remove the leaked key with a new commit](cards/privacy/delete-instead-of-revoke.md) | The old commit, clones and cached pages still contain it | Revoke or replace the key first, then tidy the history if it is worth it | The exposed value was never real. Say so where it was found, so nobody investigates twice. | Owner |
| [It is in .gitignore, so it is private](cards/privacy/ignored-folder-as-vault.md) | The file is still copied, screenshotted, uploaded and read by tools | Use an ignored folder for convenience and a secret store for secrets | The content is harmless if published, such as scratch notes about invented data. | Recommendation |
| [Keep a permanent cloud key in the CI settings](cards/privacy/long-lived-cloud-key.md) | One leak gives access until somebody notices | Let each job request a key that expires in minutes | The provider cannot issue temporary keys. Use the smallest access, a calendar date for replacement and an owner. | Recommendation |
| [Copy production data into the test environment](cards/privacy/production-data-in-tests.md) | Private data moves to the place with the weakest protection | Generate small data with the awkward shapes you found in production | You are rehearsing a migration or restore and need the full size. Do it inside production's own protection, with sending switched off, then delete it. | Recommendation |
| [Attach the whole log so nothing is missing](cards/privacy/raw-logs-in-reports.md) | Logs hold tokens, names and addresses that nobody meant to share | Share the few lines that show the problem and say how to get them | The receiver is entitled to the data and gets it through a private channel that deletes it later. | Recommendation |
| [Publish a real case with the names removed](cards/privacy/sanitized-private-case.md) | Dates, roles and an unusual event still point to the person | Write a new small case that triggers the same behavior | The person or organisation has agreed to the exact text in writing. | Owner |
| [Pass the password as a command argument](cards/privacy/secret-in-command-line.md) | It lands in shell history, process lists and build logs | Let the program read it from a secret store, a protected file or standard input | The tool accepts nothing else. Create a key for this one run with the smallest access, then revoke it. | Recommendation |
| [Use a third-party CI action by its version tag](cards/privacy/unpinned-ci-action.md) | The owner, or a thief, can move the tag to different code | Pin the full commit and let a bot propose updates | The action belongs to your own organisation and its tags are protected. | Recommendation |

### Worktrees

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Run git clean -fdx to get a fresh start](cards/worktrees/clean-to-reset.md) | The x also deletes ignored files, including settings and notes | Preview first, or use a new worktree when you need a clean copy | The checkout is disposable, such as one on a CI machine. | Recommendation |
| [Let each developer configure line endings](cards/worktrees/line-endings-per-machine.md) | The same file differs by machine, and scripts fail only for some people | Put the rule in .gitattributes and test a fresh clone | The repository holds only files that no program executes or compares. | Recommendation |
| [Mirror private notes in a second folder tree](cards/worktrees/mirrored-private-folders.md) | Two places for one task means neither is complete | Keep an app's private notes beside the app, and work across apps in one shared run folder | Private material must be stored under different access rules. Then use a separate private repository. | Owner |
| [Stash the changes and switch tasks](cards/worktrees/stash-as-parking.md) | All worktrees share one stash list, so another session can take yours | Commit to your own branch, or use a worktree for the second task | You work alone in one checkout and will restore it within minutes. | Recommendation |
| [Use Windows Git and WSL Git on the same clone](cards/worktrees/two-systems-one-clone.md) | Each stores worktree paths the other cannot read, and cleanup may remove live ones | Let one system's Git manage a clone and give the other its own clone | Every Git that touches the clone supports relative worktree links and you have tested both sides. Older versions then refuse the whole repository. | Recommendation |

### Operations

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Alert on everything that looks unusual](cards/operations/alert-on-every-cause.md) | People learn to ignore the phone | Wake someone only when users are affected and there is something to do | A cause reliably predicts harm early enough to act, such as a disk that will be full tomorrow. Make it a task for working hours. | Recommendation |
| [The average response time is fine](cards/operations/average-latency.md) | An average hides the people who wait longest | Show the slowest 1% beside the middle, with the number of requests | You plan total capacity. There an average is the right number. | Recommendation |
| [It is only configuration, so release it everywhere](cards/operations/config-change-everywhere-at-once.md) | Configuration changes behavior as surely as code does | Send it through the same small first step as code | An attack is under way and waiting is worse. Use the emergency route with someone watching. | Recommendation |
| [Deploy the image tagged latest](cards/operations/floating-versions.md) | Two servers with the same configuration can run different code | Deploy the exact digest you tested | It is a demo on your own machine. | Recommendation |
| [If the call fails, try again straight away](cards/operations/retry-immediately.md) | Everyone retries at once and keeps the struggling service down | Wait longer each time, add randomness and stop after a few attempts | The first retry goes to a different healthy server and the number of retries has a limit. | Recommendation |
| [We have backups](cards/operations/untested-backup.md) | A backup you have never restored is a hope | Restore one on a schedule, look for a known record and note the time it took | The data can be rebuilt completely from another source, and you have done it. | Recommendation |
| [If it fails, we will roll back](cards/operations/untested-rollback.md) | The old version may not understand what the new one has already written | Rehearse the way back with data written by the new version | The change writes nothing and the previous version is still running. | Recommendation |

## Not now (9)

Good ideas waiting for the problem they solve.

### Verification

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Write a formal model of the design](cards/verification/formal-model.md) | It finds impossible-looking orderings, and it takes real practice to learn | Start with a table of who can do what, in which order, and test the worst row | Several independent processes share state, mistakes cost money or data, and testing has already missed one ordering bug. | Recommendation |

### Architecture

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Store every event instead of the current state](cards/architecture/event-sourcing-by-default.md) | You gain a full history and pay for it in every later change | Keep ordinary tables and add a history table where people ask what happened | Replaying the past is the product itself, as in accounting, or auditors need to rebuild state at any moment. | Recommendation |
| [A developer portal for a handful of projects](cards/architecture/generated-catalog-platform.md) | The portal needs more upkeep than the list it replaces | Keep one Markdown table and add data when a second reader needs it | Dozens of teams maintain their own entries, or a tool needs to read owners automatically. | Recommendation |

### Process

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [A merge queue for the main branch](cards/process/merge-queue.md) | It solves a traffic problem that a quiet repository does not have | Require an up-to-date branch and add a queue when waiting starts to hurt | People update the same pull request several times a day because others keep merging first. | Recommendation |

### Agents

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Let the agent remember lessons by itself](cards/agents/automatic-memory.md) | One wrong conclusion quietly shapes every later session | Save a lesson only after it recurs, in a file people review | Remembered notes are visible, dated, easy to delete, and a comparison shows fewer repeated corrections. | Recommendation |

### Worktrees

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Replace Git commands with Jujutsu](cards/worktrees/switch-to-jujutsu.md) | It removes real annoyances and adds a second tool to every instruction | Try it alone in one clone and keep shared instructions in plain Git | Several contributors already use it, and your hooks, agents and worktree scripts have been tested with it. | Recommendation |

### Operations

| Idea | Why not | Do this instead | Reconsider when | Decided by |
| --- | --- | --- | --- | --- |
| [Inject failures into production](cards/operations/break-production-on-purpose.md) | You learn little from breaking something you already know is weak | Stop one part in a test copy and see whether anyone would notice | Known weaknesses are fixed, you can limit who is affected and stop within a minute, and the test copy no longer surprises you. | Recommendation |
| [Make every build identical byte for byte](cards/operations/reproducible-builds.md) | It gives strong proof and takes patient work on timestamps, paths and tools | Record the source revision and digest, and build once for all environments | People outside your team need to verify your releases, or a compromised build machine is a realistic threat. | Recommendation |
| [Set formal reliability targets and error budgets](cards/operations/service-level-targets.md) | A target nobody acts on is one more number on a page | Write one sentence about what users must be able to do and check it | Two groups regularly disagree about whether to build features or repair reliability. | Recommendation |
