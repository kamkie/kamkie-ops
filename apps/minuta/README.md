# Minuta

Minuta is a portable meeting assistant for Windows x64. It transcribes a conversation, suggests questions while you can still ask them and leaves a Markdown record.

Source: [kamkie/minuta](https://github.com/kamkie/minuta)
Also known as: `io.github.kamkie.minuta` (the name of its data folder)

## Where to look

| What are you changing? | Start in the project |
| --- | --- |
| What the app should do for someone in a meeting | [Product intent](https://github.com/kamkie/minuta/blob/main/docs/PRODUCT_INTENT.md) and [behavior to keep](https://github.com/kamkie/minuta/blob/main/docs/INVARIANTS.md) |
| Saved meetings and the Markdown export | [store.rs](https://github.com/kamkie/minuta/blob/main/src/store.rs) |
| Another part of the code | [Code map](https://github.com/kamkie/minuta/blob/main/docs/DEVELOPMENT.md#find-the-relevant-code) |
| Build, test or release | [Developer guide](https://github.com/kamkie/minuta/blob/main/docs/DEVELOPMENT.md) |

## Runbooks

- [Check that a changed export keeps outside edits](runbooks/check-export-edits/README.md)

## Before you share a result

Meeting files and logs can hold private conversations. Reproduce a problem with an invented meeting, as the project's [contribution guide](https://github.com/kamkie/minuta/blob/main/CONTRIBUTING.md) suggests.

[Catalog](../../CATALOG.md)
