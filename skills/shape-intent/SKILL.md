---
name: shape-intent
description: Turn a rough request, issue or set of notes into a short written intent with one concrete example, limits and labeled assumptions, drafting first and asking only what blocks the draft. Use when the user wants a request written up before work starts, needs an intent for a fix, feature or project, or asks what a change should achieve. Do not use when the user wants to be interviewed or challenged about a plan (use grill-me-with-docs) or when the behavior is already settled and only needs building.
---

# Shape intent

Give the user something to correct. Draft from the evidence, then ask about the gaps that remain.

To use this file from a project without installing it, give the agent its path:

> Read `../kamkie-ops/skills/shape-intent/SKILL.md` and use it here. People keep asking for tags in the export.

## 1. See what the request asks for

| Request | Result |
| --- | --- |
| Explain, advise or draft | Put the draft in chat and suggest where it could live. Leave files unchanged. |
| Write or update the intent | Edit the file or issue the user named. Otherwise use the place the project already keeps such notes. |
| Build it as well | Write the intent at the size below, then continue with the project's own build and review process. |

## 2. Read before drafting

Read the request, the linked issue, the project's stated purpose and the code or test closest to the behavior. Note what already exists, who else depends on it and whether the idea was rejected before. Facts you can look up are not questions for the user.

## 3. Pick the size

| Situation | Write |
| --- | --- |
| The expected behavior is agreed and something breaks it | A failing example, the expected result and the nearby behavior to protect. The issue or change description is enough. |
| One owner can decide and deliver the change | One page with the outcome, an example, limits, the approach and how to check it. |
| Different people decide the need, the behavior and the build, or a release can break someone else | An intent first. Add a specification and a plan as separate documents when their owners need them. |
| Nobody can say what belongs in the project | A project intent covering who it is for, an example of success, goals and non-goals. |

Use the project's own template if it has one. A shared engineering home may offer more, such as `templates/intent/`. The outline below works without either.

## 4. Draft

```markdown
# <What someone will be able to do>

**Who and why.** <The person, what they do today and what it costs them.>
**Example.** <One real-looking input and the result they should see.>
**Must stay the same.** <Nearby behavior or a promise to protect.>
**Not included.** <Something people might expect here, and why it is left out.>
**Assumptions.** <What the draft takes for granted, where it came from and what changes if it is wrong.>
**Open.** <The question, and who can answer it.>
```

Describe the outcome before the solution. "Add a tags column" is a solution. "Someone can sort last month's entries by tag in a spreadsheet without retyping them" lets the reader judge other solutions.

Keep the user's words where they carry meaning. Leave a section out if it has nothing to say. Never turn a guess into a requirement. Label it as an assumption.

## 5. Ask about what blocks the draft

Show the draft with the questions. Ask only when different answers would lead to different work and the evidence doesn't settle it. Give a recommendation and what it gives up. One or two questions are usual. Choose small, reversible details yourself and list them as assumptions.

If the answers keep opening new decisions, tell the user that an interview would fit better and suggest `grill-me-with-docs`.

## 6. Check and finish

Compare the final text with the request and every answer. A corrected assumption should be gone from the whole draft, including the example. Try the example against "Not included" and "Must stay the same". If they conflict, the intent isn't settled yet.

Tell the user where the text is, or that no files changed. Name the open questions and the next step.
