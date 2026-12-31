# Review lab

Give several reviewers the same small changes and compare what they find, what they get wrong and how long you spend checking them. [Which reviews to compare](../docs/options/review-lab.md) explains the choices.

> **Taking the test yourself?** Stay out of `answers/` until you finish.

## Run a comparison

**1. Plan it.** The default compares Codex's built-in review with a focused one. This step starts no model.

```sh
node review-lab/lab.mjs prepare
```

For Claude alone, or for both families with a repeat:

```sh
node review-lab/lab.mjs prepare --reviews claude-native,claude-focused
node review-lab/lab.mjs prepare --reviews codex-native,claude-native,codex-focused,claude-focused --repeat 2
```

The second plan has 64 reviews. Try `--cases webhook-delivery,private-notes` first. The command prints the run folder and the exact client command for each review.

In Git, the default is `_private/runs/<id>/` at the primary checkout root, including when you start in a subdirectory or a linked worktree. Pass the printed absolute path to later commands. To choose another name, use `--run` with an ignored directory in the same primary checkout. The whole directory needs ignore coverage because reviews contain text, prompts and JSON. Outside Git the default starts under the current directory.

**2. Run it.** This uses your Codex or Claude quota. Stop and restart it at any time. Finished reviews are kept.

```sh
node review-lab/lab.mjs run --run <folder>
```

**3. Judge the findings.** `judge` writes `judge.json` in random order, without review names.

```sh
node review-lab/lab.mjs judge --run <folder>
```

Compare each review with `answers/<case>/key.json` and fill in the sheet:

| Verdict | Meaning |
| --- | --- |
| `hit` | Describes a defect in the key. Add its id as `defect`. |
| `false` | The claimed problem does not happen. |
| `extra` | A real problem missing from the key. Add a reproduction as `evidence`. |
| `nit` | True, but no behavior is broken. |
| `none` | No claim, for example "looks good". |

Split an entry if it contains several claims. Record your `minutes` for each review. If the reviewer could not read the code, write the reason in `unusable`. A person should judge, or a model that produced none of the reviews. Writing style can still give a reviewer away.

**4. Test suggested fixes** where the outcome matters:

```sh
node review-lab/lab.mjs fix --run <folder> --review <id> --finding 1
node review-lab/lab.mjs check-fix --run <folder> --review <id> --finding 1
```

`fix` creates a fresh repository and prints a prompt with that finding. Apply it yourself or give it to an agent. `check-fix` then runs the project's original checks and the hidden proof. It executes the edited code on your machine, so read the change first.

**5. Compare.**

```sh
node review-lab/lab.mjs score --run <folder>
```

## Read the result

- **Defects found** counts each defect once per review, however many findings mention it.
- **Clean changes flagged** is the share of correct changes with at least one false finding.
- **Fixes that work** covers only the fixes you tested.
- **Run seconds** adds the reviews together, even if they ran at the same time.
- **Tokens** come from the client and include cached input. Codex and Claude count differently, so compare them within one family. `unknown` means the client did not report them, as with Codex's built-in review.
- A failed or unusable review is left out, along with any review that checked its findings. It is not a miss.

Repeat a comparison before acting on a difference of one or two defects. The examples are short JavaScript projects, so a good score here says little about a large change in another language. They are public too, and future models may have seen them. Add a few private cases from your own history for a decision that matters.

## Use another reviewer

For any tool or person, plan `--reviews manual`. Give the reviewer the printed repository and `prompt.md`, save the answer to a file and record it:

```sh
node review-lab/lab.mjs record --run <folder> --review <id> --answer answer.md --seconds 240
```

To automate a client, add it to [variants.json](variants.json). `{answer}` is the file for its final text and `{effort}` the chosen level. A command with a `prompt` receives it on standard input.

## What the commands control

- **Same input.** Every review gets its own Git repository in the temporary folder, with the original on `base` and the change on `HEAD`. The project README, commit message and checks are part of it.
- **Same settings.** Personal client settings are off by default, so other people can repeat the run. To test your daily setup, remove `--ignore-user-config` or `--safe-mode` in `variants.json`. Pass `--codex-model` and `--claude-model` to pin a model.
- **Built-in means built-in.** `codex exec review --base` does not accept extra instructions. The focused version uses the same reviewer and names the range in [its prompt](prompts/focused.md). That reviewer keeps its own answer format.
- **Read only.** Codex uses its read-only sandbox. Claude can read, use Git and run the checks. A review that edits the repository is rejected.
- **Hidden answers.** The runner checks the event stream and final answer for paths into the lab or current run. References to the temporary review workspace are normal. A client that echoes its full answer destination under the run folder can trigger the check without opening a file. Inspect `events.jsonl` before retrying. This check can miss access that leaves no path in the output. For stronger isolation, copy the prepared repository to a container or another computer.

On Windows, a blocked Codex sandbox can exit successfully with an answer such as "could not inspect the changes". `run` prints how many commands were refused. Read those answers before you score them.

## Add a case

1. Put the original project in `cases/<name>/before/`, the changed files in `changed/` and the commit message in `case.json`. Include a README that states the promised behavior and a `checks.mjs` that passes in both versions.
2. Write the hidden `proof.mjs` and `key.json` in `answers/<name>/`. `fails` lists the proofs each version should fail. For a defect, add the corrected files in `fix/`.
3. Run `node review-lab/lab.mjs check`.

Use invented examples in this repository. Keep private cases in a private copy.
