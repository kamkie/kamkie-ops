# Compare code reviews on known changes

**Is the built-in review good enough, or does a focused prompt or a second model earn its extra time?** The [review lab](../../review-lab/README.md) gives each reviewer the same eight small changes. Five contain a known defect and three are correct. Reviewers do not see which is which.

## Try it

You need Node 20 or newer and Git. The first command uses no model:

```sh
node review-lab/lab.mjs check
```

It reproduces each defect, confirms the correct changes and tests the reference fixes. This shows that the examples are sound. To learn how well a reviewer does, [run a comparison](../../review-lab/README.md#run-a-comparison).

## Choose a review

Start with the built-in review you already use. Add one alternative at a time.

| Review | Choose it when | What it costs |
| --- | --- | --- |
| **Built-in** Codex `review` or Claude `/code-review` | You want the default to beat | One review |
| **Focused**, one prompt that asks for a concrete failing example | The built-in review reports too many claims you cannot confirm | One review and a prompt to maintain |
| **Both families**, all findings from Codex and Claude | A missed defect costs more than extra reading | Two reviews and more findings to check |
| **Checked by the other family**, only findings it can reproduce | False findings are the main complaint | A second pass, which can also drop a real defect |

One family is enough for the first two. To see whether a second family helps more than a second try, run a focused review twice and compare `codex-twice` or `claude-twice` with `focused-pair`.

Keep the built-in review unless another option finds more on your own changes for effort you would accept. Eight examples can expose a clear weakness. They cannot rank two close results.

## What published results suggest

These findings shaped the options above. They come from different tasks and models, so check them against your own.

- **More findings can mean more noise.** [CR-Bench](https://arxiv.org/abs/2603.11078) reports a low signal-to-noise ratio when agents are built to find every issue. The lab therefore counts false findings and your reading time.
- **Correct code gets flagged too.** [A study of requirement checks](https://arxiv.org/abs/2603.00539) found that models often reject correct code, and that asking for explanations and corrections made this worse. That is a counterexample to the focused prompt here, which asks for both. The correct changes test it.
- **A second model finds different errors, with limits.** In [one experiment](https://arxiv.org/abs/2610.01471), a fresh review plus one from another model matched more planted errors than two fresh reviews by the same model, 56.7% against 42.7%. It was not significantly better than two reviews by the stronger other model.
- **A fresh session is a cheaper first step.** [Cross-Context Review](https://arxiv.org/abs/2603.12123) found that a repeated review helped only in a new session. Its lead over a single review in the original session was not significant.
- **Tests can judge a review.** [c-CRAB](https://arxiv.org/abs/2603.23448) turns human review comments into tests. The lab uses the same idea to check whether a suggested fix works.

For larger changes from real repositories, use [ReviewBench](https://github.com/review-bench/ReviewBench). It has 219 pull requests with human-reviewed findings.

The built-in commands follow the [Codex review guide](https://learn.chatgpt.com/docs/code-review.md?surface=cli) and the [Claude Code review guide](https://code.claude.com/docs/en/code-review-local).

## Remove it

Run `node review-lab/lab.mjs clean --run <folder>` for each comparison you made. Then delete `review-lab/`, `tests/review-lab.test.mjs`, this page and any `review-lab-*` folders under `_private/runs/`. Nothing is installed elsewhere.
