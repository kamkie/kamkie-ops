# Short path for a fix

Use this when people already agree on what should happen. The issue, the test and the review can hold everything.

1. **Show the failure.** Find the smallest input that goes wrong. Write down what happened and what should happen. Check the project's docs to confirm the expected behavior is a promise and not a guess.
2. **Pick something to protect.** Choose a nearby case that works today and could break with the fix.
3. **Write the failing test.** Run it before the fix. It should fail for the reason you described. If it passes, the example doesn't show the problem yet.
4. **Fix and rerun.** Run the new test, the nearby case and the project's usual checks.
5. **Explain it in the review.** Use the [fix note](../templates/intent/fix.md) as the issue or change description. Say what you ran and what you couldn't check.
6. **Follow it to the user.** If the fix is released, repeat the example on the released version.

## Example

A Day Log export for January 30–31 leaves out January 31. The test expects entries A and B, and gets only A. The nearby case is C on February 1, which must stay out. The fix changes one comparison.

[The filled-in note](../templates/intent/examples/day-log/fix.md) comes with code you can run:

```sh
node --test tests/design-day-log.test.mjs
```

## When to switch

Move to the [full path](full.md) if people disagree about the expected result, if an older client or stored file depends on the current behavior, or if the fix can't be undone after release. Bring the failing example along. It becomes the example in the intent.

[All paths](README.md)
