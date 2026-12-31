# Practice cards

A library of engineering habits to keep, adapt, postpone or reject. Use it when someone suggests a familiar idea and you want the case against it, or when you want to record why your project said no.

## Try

Read [what we turn down](../../practices/REJECTED.md). For search and filters, open `practices/browse.html` from your clone in any browser.

An agent can use the same cards:

> Before you propose a process change, run `node tools/practices/practices.mjs list --search "review"` and read the matching cards.

## Choose

| You want | Use |
| --- | --- |
| A quick answer to "why don't we do that?" | [What we turn down](../../practices/REJECTED.md) |
| Search across examples and sources | `practices/browse.html` |
| Results in a script or an agent | `node tools/practices/practices.mjs list --json` |
| Reading only, without Node | The Markdown files in [practices](../../practices/README.md) |

Cards marked as recommendations are suggestions. [Prune them](../../practices/README.md#prune) until the list says what you believe.

## Remove

Delete `practices/`, `tools/practices/`, `tests/practices.test.mjs`, `tests/practices-tool.test.mjs` and this page, then remove links to them. Nothing is installed and nothing outside these paths is changed.

## Sources

Every card links to the public pages behind it. To list them, run `node tools/practices/practices.mjs sources`. Three that shaped the format:

- [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions) for short records that explain their context.
- [Rust RFCs](https://github.com/rust-lang/rfcs) for keeping the reasoning behind a proposal in public.
- [Diátaxis](https://diataxis.fr/how-to-guides/) for titles that say what a page does.
