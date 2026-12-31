---
name: write-feature-brief
description: "Turn a chosen direction into a small, testable feature brief or a full project specification."
---

# Draft a feature from a user decision

Read the project's current behavior, decisions and issue format. Separate decided outcomes from guesses. Capture the user's starting state, action and observable result. Name what a regression would look like.

For a **short brief**, fill this in directly.

> When ___, a ___ needs to ___. Today ___. Afterward ___.
> Example input ___ → visible result ___. Preserve ___.
> Outside this change ___. Open decision ___ affects ___.

For a **full specification**, add actors, permission differences, persisted and transmitted shapes, empty and error states, compatibility, rollout, recovery and a measure with a baseline. Connect each promise to a check and owning surface. Walk a failed action and a repeat through the proposed behavior. Return the brief in the project's chosen medium with unanswered product choices visible.

## Worked case

A reader picks a second folder while the first loads. The second folder stays selected even if the first finishes later. If loading fails, keep the second label with a retry. Preserve keyboard focus. Bulk moving files belongs to a separate change.

## What could fool you?

“Responsive navigation” lets an implementation pass while showing the wrong folder. Tighten the example when two readers predict different outcomes. If the product intentionally shows cached data, specify its label and expiry.
