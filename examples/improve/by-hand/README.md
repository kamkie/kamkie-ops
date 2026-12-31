# Improve something with a page of notes

No tools, installation or agent required. Copy the section you need into an issue or a private note. Each one takes a few minutes for a small change.

## Show that a feature works

| Question | Filled-in example |
| --- | --- |
| What does the person want? | A report with January 30 and 31 |
| What could look right and be wrong? | "Exported 2 entries" while last month's file stays in place |
| Starting point | Put an old `report.json` in an empty folder |
| Action | Export January 30 through 31 |
| What must be visible? | A file saved just now, containing A and B |
| Valid neighbor | March 1 has no entries, so a new empty report is correct |
| What happened? | The file still held OLD. The export did not write it |

Before trusting the check, try it once on a broken version.

## Check a speed claim

1. Write the claim and what you time.
2. Confirm both versions give the same correct answer for the same input.
3. Run old, new, new, old, and continue until each has five times.
4. Compare the middle values. If the two ranges overlap a lot, call it "no clear difference".
5. Write what limits the speed, or "unknown".

| Run | Old | New | Both correct? |
| --- | --- | --- | --- |
| 1 | 41 ms | 33 ms | Yes |
| 2 | 43 ms | 34 ms | Yes |

*Invented numbers. Two runs show the layout, not a result.*

## Learn from a correction

> **What happened:** I said the export worked. The file was from last month.
> **Missed decision:** Open the file before reporting success.
> **Seen before?** Twice, in two tasks.
> **Smallest change that would catch it:** A check that starts with an old file.
> **Tried on the old mistake:** It fails, as it should.
> **Tried on a valid empty report:** It passes.
> **Look again:** After the next five exports.

## Compare two versions of an instruction

1. Pick two tasks that went wrong, one new task of the same kind and one that already works.
2. Decide what would make you adopt the change.
3. Run every task in a fresh session with the old version, then with the new one. Mix the order.
4. Ask someone else to rename the results 1 to 8 and keep the key.
5. Choose the better result in each pair, then open the key.
6. Keep the old version if the new one wins nothing or harms the task that worked.

## Improve one number

| Try | Idea | Before | After | Tests | Keep? |
| --- | --- | --- | --- | --- | --- |
| 1 | Look at ten dates only | 20,100 | | Failed | No |
| 2 | Halve the sorted list each time | 20,100 | 1,353 | Passed | Yes |

Change one thing per row. Undo it before the next row unless you keep it.

## Pick up old work

Write down what you wanted, what is true now, what is still open and one next action. Check the branch or issue before trusting an old note.

[Tool-assisted versions](../../../docs/options/improve.md)
