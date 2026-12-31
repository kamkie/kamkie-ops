---
name: design-interview
description: Interview the user about a project plan or direction, challenge it against what the project already promises, and settle its intent, goals, non-goals and the decisions worth remembering. Then update the project's docs, or propose the wording when the user wants advice only. Use when the user asks to be grilled or challenged about a plan, wants to work out what a new or existing project is for, or wants its intent docs to match what was decided. Works for a project that has no docs yet.
---

# Design interview

Challenge the plan until the next step is clear. Leave behind a short explanation of what was decided and why. The edit is often only a sentence or two.

To use this file from a project without installing it, give the agent its path:

> Read `../kamkie-ops/skills/design-interview/SKILL.md` and use it here. I want finished reports to reach the team without extra work.

## 1. Find the project and read first

Identify the project being discussed and the checkout to edit. They can differ from the folder where the session started or where this file lives. In a linked worktree, edit the active worktree.

The request sets what happens to the answers:

| Request | Result |
| --- | --- |
| Interview, challenge or advice only | Propose the wording and its location in chat. Leave files unchanged. |
| Update the docs, or "interview me and document our decisions" | Edit the docs. |
| Build the change as well | Edit the docs, then implement and test the settled behavior. |

An explicit limit wins, so "grill me with docs, advice only" leaves files unchanged. Answering your questions or planning to continue later does not turn an advice request into an editing one. If the user later asks for the edit, make it.

Read the project's instructions and whatever explains its purpose, such as the README, `docs/INTENT.md` or decision records. Check the code, issues and history the plan touches. Look for:

- what the project already promises, rules out or has tried and rejected
- where the plan conflicts with that or with how the code behaves
- what the plan takes for granted

Look up facts yourself. Reuse answers the user has already given. Save the questions for choices the user still has to make.

## 2. Ask what could change the outcome

Start with the answer that could change the most. Sometimes that is whether the plan belongs in this project at all. Ask independent questions together. Hold a question back while its options depend on another open answer.

Give each question the relevant finding with its source, your recommendation and what it gives up. Word it so that "yes" accepts the recommendation. For example:

> **1. Should people send a finished report themselves, using an "Email report" button?**
> `docs/INTENT.md` says the user decides what leaves the device. A button keeps that promise and costs one click per report. Automatic email would save the click and change the promise.

Test a vague answer with a specific case. Check each answer against the docs, earlier answers and options already rejected.

- **The user clearly corrects something.** The correction replaces the old answer. Use it from then on and mention what it replaced. Correct the doc too if the request includes edits. For advice only, propose the new wording. Look again at any later answer that relied on the old one.
- **It is unclear whether they meant to change it, and the difference matters.** Show both versions and ask which one stands.

Settle small, reversible details yourself. Stop when the remaining questions would change neither the next step nor the docs, or when the user wants to stop.

If the interview pauses, end with a short summary in chat of what was decided, what was turned down and what is still open. The user can continue from it later. For example, "Advice only. Challenge my plan, we'll continue tomorrow" gets a chat summary and creates no file.

Save an interview record only when the user asks for one. That request covers the record, not the project's docs. Continue an existing record if the user points to it. Otherwise keep it in the primary checkout, in a path Git ignores. In an engineering home, use `apps/<key>/_private/runs/<id>/` for one app or `_private/runs/<id>/` for work across apps. The home may offer a format, such as `workflows/resumable/`.

## 3. Word what the next person needs

When the request includes edits, update the docs as answers settle. For advice only, propose the same wording and location in chat. The rest of this section applies to both. Use the files and format the project already has.

| What was settled | Where it goes |
| --- | --- |
| Who the project serves, what should improve for them or what it leaves out | The intent doc. Revise the goal or non-goal that already covers it before adding another. |
| A choice someone could reasonably reopen because the reason isn't visible | The project's decision records if it has them. Otherwise a short paragraph next to the goal or feature it explains. |
| Behavior people rely on | The doc that already describes it. When building the change, cover it with a test too. |
| A word people were using for two different things | The project's glossary if it has one. Otherwise define it where a reader first meets it. |
| A detail that is easy to change, such as a timeout or label | The work itself. If the reason isn't obvious, a code comment or the change description can carry it. |

For a decision, give the choice, the main alternative, the reason and what would make it worth revisiting. The email answer above could become this paragraph next to the sharing goal:

> People send each report themselves. We considered automatic email, but a report can contain details its author wants to remove first. Revisit this if teams ask for scheduled reports that nobody edits.

Mark behavior as planned until it is built. When a decision changes, revise the current explanation. Follow the project's convention if it keeps superseded records.

If the project has no statement of intent, draft one for the README or `docs/INTENT.md`. Cover who it is for, one example of success, its goals and its non-goals. Use what the user said or confirmed. A useful non-goal names something people might actually propose and explains why it doesn't fit.

## 4. Choose the right owner

- **Project.** Its purpose, promises and exceptions belong in its tracked docs, where someone with only a clone can read them.
- **Shared engineering home.** A practice that several projects use belongs in the home's guide. Projects link to it. If a project does something different, record the difference and the reason in that project.
- **Personal instructions or a local override.** One person's preferences and machine paths belong here. Codex reads `AGENTS.override.md` instead of the `AGENTS.md` beside it, so a new override should tell the agent to read that file too. If an override contains a decision that other contributors need, propose moving it into the project's docs.

A home can have its own intent doc. Change it only when the discussion is about the home and the request includes edits. If the home is unavailable, continue with the project alone.

In wording meant for a public project, leave out names, private quotes and internal details that came up in the interview.

## 5. Check the result against the answers

Go back through the user's answers in order, including corrections, and compare each one with the final wording. For advice, check the proposed wording the same way.

- Does the text say what the user chose, with the limits they gave?
- Has a rejected option or an assumption they corrected come back, perhaps in an example, a goal or the plan?
- Does another doc still state the old decision?
- Is anything presented as decided that the user never settled?

Fix a mismatch where the answer is clear. If two answers still conflict, ask about that conflict. For example, the user rejected automatic email, but the updated goal says "reports reach the team as soon as they are finished". Rewrite the goal: "The author can send a finished report in one click."

## 6. Finish

Reread the wording as someone who missed the conversation. Then tell the user what changed and where, or that no files changed. Say which decisions stayed out of the docs and what is still open.

---

Adapted from ideas in Matt Pocock's [grilling](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/grilling/SKILL.md) and [domain-modeling](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/domain-modeling/SKILL.md) skills, which his [grill-with-docs](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/grill-with-docs/SKILL.md) combines ([MIT](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/LICENSE)). The check against earlier answers follows an idea in BDK's [verify-design](https://github.com/broneq/bdk/blob/3496b1acc9a499b68527e97c2f1a5b3c2f724ac2/plugins/bdk/skills/verify-design/SKILL.md) ([MIT](https://github.com/broneq/bdk/blob/3496b1acc9a499b68527e97c2f1a5b3c2f724ac2/LICENSE)).
