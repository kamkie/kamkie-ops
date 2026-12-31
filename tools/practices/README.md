# Practice card tool

Lists, checks and prunes the [practice cards](../../practices/README.md). It needs Node 20 or later and no packages.

```text
node tools/practices/practices.mjs --help
```

`practices.mjs` holds the commands, `lib.mjs` reads and checks cards, and `browser.mjs` renders `practices/browse.html`. Only `sources --online` uses the network.
