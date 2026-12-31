# Resumable interview

Use this when you want a saved record because decisions take several sessions, several people answer, or one changed answer can undo later ones. It is optional. Without it, either [skill](../README.md#two-ways-to-work-out-the-intent) works in chat, and a short summary is enough to continue later. Asking for a record doesn't ask for changes to the project's documents.

The record keeps each question, its options, the recommendation, the answer and what was turned down. A new session can continue without asking again. At the end you can check that the documents still say what was decided.

## Pick a form

| Form | What you get | Cost |
| --- | --- | --- |
| [Notes by hand](../../templates/intent/interview.md) | A Markdown table anyone can edit | You track dependencies and compare the result yourself |
| [interview.mjs](interview.mjs) | Lists the questions that are ready, flags answers to reconsider and checks the final wording | Needs Node.js 20 or later and structured options |

## Where to keep it

Answers can include names and private reasons. Keep the record in ignored storage in the primary checkout. In an engineering home that is `apps/<key>/_private/runs/<id>/interview.json` for one app, or `_private/runs/<id>/interview.json` for a decision across apps. In a project, use a path it already ignores.

`start` refuses a path that Git would let you commit, or one inside a linked worktree, where cleanup could delete it. Use `--shared` only for a record that is safe to publish. One person or agent should write to a record at a time.

## Work through an example

Day Log users want tags in their export. The project's Day Log 1.x import accepts only three columns, so the first question is who gets the new column. The commands run from the home's primary checkout and work in Bash and PowerShell.

The record below belongs to one app, Day Log. If this work already has a run, use its folder. Replace `apps/day-log/_private/runs/export-tags/interview.json` with `<evidence>/interview.json` in every command, where `<evidence>` is the full path of that folder. Put the path in quotes if it contains spaces.

1. Start the record and add the questions. `--after "Q1=opt-in"` means Q2 matters only if Q1 is answered that way.

   ```sh
   node workflows/resumable/interview.mjs start apps/day-log/_private/runs/export-tags/interview.json --topic "Tags in the Day Log export"
   node workflows/resumable/interview.mjs ask apps/day-log/_private/runs/export-tags/interview.json Q1 --question "Should tags be exported only when someone asks for them?" --options "opt-in|always" --recommend opt-in --because "Day Log 1.x rejects a fourth column." --source "importVersion1 in day-log.mjs"
   node workflows/resumable/interview.mjs ask apps/day-log/_private/runs/export-tags/interview.json Q2 --question "Should people choose tags again for every export?" --options "each-export|remembered" --recommend each-export --because "Tags can be private, so a forgotten setting could share them." --after "Q1=opt-in"
   ```

2. See what is ready. Only Q1 appears, because Q2 depends on it.

   ```sh
   node workflows/resumable/interview.mjs next apps/day-log/_private/runs/export-tags/interview.json
   ```

3. Record the answers. `--note` can hold the reason in the person's words. Use `--new-option` when they choose something you didn't list.

   ```sh
   node workflows/resumable/interview.mjs answer apps/day-log/_private/runs/export-tags/interview.json Q1 opt-in
   node workflows/resumable/interview.mjs answer apps/day-log/_private/runs/export-tags/interview.json Q2 each-export --note "I share exports with other people."
   ```

4. Write the decision in the project's document, then record the same sentence. Use `--in none` for an answer that needs no documentation.

   ```sh
   node workflows/resumable/interview.mjs decide apps/day-log/_private/runs/export-tags/interview.json D1 --from "Q1=opt-in,Q2=each-export" --in templates/intent/examples/day-log/change/spec.md --text "Tags are left out unless the person selects them for that export."
   ```

5. Check the result. `--project` is the checkout that contains the documents, which can be a different worktree from the record. It defaults to the current folder.

   ```sh
   node workflows/resumable/interview.mjs check apps/day-log/_private/runs/export-tags/interview.json --project .
   ```

To resume later, run `show` and then `next`.

If Q1 later changes to `always`, `check` reports that D1 no longer matches its answers. If it then changes back to `opt-in`, Q2 returns to the list so someone can confirm that the earlier answer still holds.

A [finished record](../../templates/intent/examples/day-log/interview.json) for this example is included. It is invented, so it is safe to commit.

## What the check can't tell you

It compares recorded choices and exact sentences, ignoring line breaks. Exit code 0 means they match, 1 means there is something to fix and 2 means the command could not run. It can't notice that another paragraph contradicts the decision. Read the finished document against the answers, especially the options that were turned down. For a costly decision, ask someone who didn't write it to do that.

## Remove it

Delete the record once its decisions are in the project's documents and nobody needs the history. Nothing else depends on it.

---

The question order comes from Matt Pocock's [grilling](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/grilling/SKILL.md). Saving answers and comparing the design with them comes from Przemysław Broniszewski's BDK, in [its grilling reference](https://github.com/broneq/bdk/blob/3496b1acc9a499b68527e97c2f1a5b3c2f724ac2/plugins/bdk/skills/design-architecture/references/grilling.md) and [verify-design](https://github.com/broneq/bdk/blob/3496b1acc9a499b68527e97c2f1a5b3c2f724ac2/plugins/bdk/skills/verify-design/SKILL.md). Both projects use the MIT license. This script and text are original and need neither project.
