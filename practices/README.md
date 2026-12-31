# Practice cards

Good and bad engineering habits, each with a verdict, a case where it goes wrong, a version that works and the sources.

- **[What we turn down](REJECTED.md)** lists every rejected idea with the reason, the alternative and what would change the verdict.
- **[All cards](INDEX.md)** lists everything by area.
- **`browse.html`** searches and filters the same cards. Open it from a clone. It works offline.

## Who decided?

Most cards are **recommendations**. They are advice to accept, change or delete. A card marked **owner** states where the owner made that decision, for example in the project intent. The owner decided the verdict. The examples, ideas and sources on that card are still ours.

| Verdict | Meaning |
| --- | --- |
| Keep | Do this by default |
| Adapt | Useful in a narrower form than people usually adopt |
| Reject | Do not do this. The card says when to look again. |
| Defer | Good idea, wrong time. The card names the problem to wait for. |

The examples are invented. Day Log is a notes app, Harbor Bookings rents berths and Seed Library lends seeds.

## Prune

Run these from the repository root with Node 20 or later.

```text
node tools/practices/practices.mjs list --verdict reject --area agents
node tools/practices/practices.mjs remove merge-queue formal-model
node tools/practices/practices.mjs remove merge-queue formal-model --yes
```

The second command shows what would change. The third deletes the cards, cleans up references to them and rebuilds the lists. Deleting card files by hand works too. Run `build` afterwards to do the same cleanup. You can also tick cards in `browse.html`, which then shows the command to run.

To make a verdict your own:

```text
node tools/practices/practices.mjs decide deploy-freeze adapt --basis "Agreed for the December holiday period"
```

Use `--basis` to say where or why you decided. Without it, confirming an owner's verdict keeps the existing basis. A changed verdict gets today's date, and the earlier verdict and its basis move to `history` on the card.

## Add or edit

Copy [TEMPLATE.md](TEMPLATE.md) to `cards/<area>/<name>.md`, or edit a card directly. Then run:

```text
node tools/practices/practices.mjs build
node tools/practices/practices.mjs check
node tools/practices/practices.mjs sources --online
```

The last command opens every cited page and looks for the phrase stored beside its link. It shows that the page still says those words. Whether they support the card is for a person to judge. Update `checked` after you have read the source again.
