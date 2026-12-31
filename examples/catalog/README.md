# Compare ways to keep an app list

Two small fictional homes let you try each way of keeping an app list without touching the real one. Run the commands from the root of this home with Node.js 20 or later.

## One home, three sources

[home](home/CATALOG.md) describes the same two apps three times, so you can compare the formats. A real home keeps one.

| Source | The file you edit | Index |
| --- | --- | --- |
| Handwritten | [CATALOG.md](home/CATALOG.md) and each [app page](home/apps/parcel-desk/README.md) | The same `CATALOG.md` |
| Central | [apps.json](home/apps/apps.json) | Generated |
| Per app | [app.json](home/apps/parcel-desk/app.json) in each app folder | [Generated](home/GENERATED.md) |

```sh
node tools/catalog/cli.mjs compare handwritten central --root examples/catalog/home
node tools/catalog/cli.mjs compare handwritten per-app --root examples/catalog/home
node tools/catalog/cli.mjs find parcel_desk --root examples/catalog/home
node tools/catalog/cli.mjs check --source per-app --index GENERATED.md --root examples/catalog/home
```

Change a title in one `app.json` and repeat the last command. It names the page and the index that no longer agree.

## A home you cannot move yet

[two-tree](two-tree/registry.json) keeps guides and operations in separate folders and uses underscores in its keys. The [adapter](two-tree/adapter.mjs) reads that layout as it is.

```sh
node tools/catalog/cli.mjs list --source ./adapter.mjs --root examples/catalog/two-tree
node tools/catalog/cli.mjs find parcel-desk --source ./adapter.mjs --root examples/catalog/two-tree
node tools/catalog/cli.mjs check --source ./adapter.mjs --root examples/catalog/two-tree
```

The old key still works, and so does the new spelling. Nothing is moved or rewritten.

[Choose one](../../docs/options/apps.md)
