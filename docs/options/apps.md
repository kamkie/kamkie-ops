# Find an app and keep the list correct

Someone asks, "Why did my last day disappear?" They should reach the right app, its code and a procedure from one page. This guide shows how that works here and which parts you can swap or delete.

**Start with the handwritten list.** With a handful of apps it needs no extra files and no generated step. The checker finds broken links either way.

## Try it

By hand, open the [catalog](../../CATALOG.md), choose [Day Log](../../apps/day-log/README.md) and follow the question that matches. Day Log is fictional. These pages are for real projects.

| App | A procedure to try |
| --- | --- |
| [Minuta](../../apps/minuta/README.md) | [Check that a changed export keeps outside edits](../../apps/minuta/runbooks/check-export-edits/README.md) |
| [Stackverse](../../apps/stackverse/README.md) | [Check the pagination contract on one backend](../../apps/stackverse/runbooks/check-pagination-contract/README.md) |
| [AI Commit All](../../apps/ai-commit-all/README.md) | [Check when Push asks first](../../apps/ai-commit-all/runbooks/check-push-fallback/README.md) |

With Node.js 20 or later, run these from the root of this home.

```sh
node tools/catalog/cli.mjs find day_log
node tools/catalog/cli.mjs find domains/reporting.md
node tools/catalog/cli.mjs check
```

The first finds the app by its old name. The second opens a page that belongs to no single app. The third checks names, pages, the index and relative links, and exits with code 1 if something is wrong. Add `--online` to ask whether the source repositories still answer.

## Choose how to keep the list

| Choice | Pick it when | What it costs |
| --- | --- | --- |
| **Handwritten** (default) | One or two people keep the list and only people read it | You edit the app page and one row in the catalog |
| **Per app**, `apps/<key>/app.json` | Another tool reads the facts, or several people add apps at once | A small file per app, and a generated table to refresh |
| **Central**, `apps/apps.json` | Another tool reads the facts and one person reviews them all | One file that everyone edits |
| **Adapter** | You already have a registry and cannot move it | About 25 lines of code to maintain |

The [examples](../../examples/catalog/README.md) show all four with the same commands.

### Switch to a generated list

1. Run `node tools/catalog/cli.mjs convert per-app`, or `convert central`. It copies what your pages already say and records the choice in `apps/catalog.json`. It never overwrites a descriptor.
2. In `CATALOG.md`, give the generated table its own section. Move the app rows out of the old table and keep that table's heading, header and other rows together. The result looks like this:

   ```markdown
   ## Find an app

   <!-- catalog:start -->
   <!-- catalog:end -->

   ## Find another owner

   | What are you changing? | Start here |
   | --- | --- |
   | Shared engineering practices and the project starter | [kamkie-ops](README.md) |
   ```

   `generate` writes a complete table, with its header, between the two markers. Everything outside them stays yours.

3. Run `node tools/catalog/cli.mjs generate`, then `check`. After each later change, run both again.

To go back, remove only `"source"` from `apps/catalog.json`. Keep the file if it holds anything else, such as the typed `references` described below. Delete the descriptors: `apps/apps.json`, or each `apps/<key>/app.json`. Then remove the two marker lines. The generated table is already complete and becomes your handwritten one. Run `check` to confirm.

### Use an adapter

Copy the [example adapter](../../examples/catalog/two-tree/adapter.mjs), change the field names and pass it with `--source ./path/to/adapter.mjs`. An adapter is code that runs on your machine, so read one before you use it.

## Add or rename an app

Copy [templates/app](../../templates/app/README.md) to `apps/<key>/`, fill in the page, rename or delete the sample runbook and add a catalog row. Use lowercase words joined by hyphens for the key.

Once people use a key, keep it. If you must rename one, move the folder and put the old key on the `Also known as` line. The checker stops if two apps claim the same name, including names that differ only in letter case.

Some pages have no app, such as a shared database or a rule like [what a report's dates mean](../../domains/reporting.md). Put them in `domains/` or link to them where they are. To give another page a typed name, add it to `apps/catalog.json`, next to any settings already there:

```json
{ "references": [{ "id": "guide:exports", "title": "Exports", "path": "guides/export-compatibility.md" }] }
```

## Good and bad practice

Suppose Day Log used to be called `day_log`, and an old note still uses that name.

**Bad.** A script turns every underscore into a hyphen to find the folder.

```js
const folder = `apps/${name.replaceAll('_', '-')}`
```

It works for Day Log. Then someone adds an app whose real name has an underscore, or two apps whose names differ only by one. The script opens the wrong page or creates a second folder, and nobody sees an error.

**Good.** The page says which old name it accepts.

```markdown
Also known as: `day_log`
```

`find day_log` opens Day Log. A name nobody listed gets a suggestion and exit code 1, so a person decides.

| Do | Avoid | Why |
| --- | --- | --- |
| Link to the project's build guide | Copying its commands onto the app page | The copy stays behind when the project changes. A runbook may repeat a command when it also records the version it was run against. |
| Keep one page per app and link its runbooks from there | One folder for documents and another for operations | People look in one, miss the other and assume nothing exists. |
| Keep private notes in `apps/<key>/_private/` in the primary checkout | A second private tree that repeats the app names | Two places to look means half the history gets missed. See [local state](state.md). |
| Check links after every move | Trusting a generated list to stay correct | Generation covers only its own table. The links people wrote around it still break. |

## What we left out, and when to look again

| Idea | Why not now | Look again when |
| --- | --- | --- |
| Generated list as the default | It adds files and a step to maintain four rows | A second tool needs the same facts, or the table goes wrong twice |
| A descriptor inside each source repository | Every project would need a change before the list works | Each project has its own team that will keep the file current |
| A catalog service such as Backstage | It needs hosting and upkeep, and the list still needs registering | People need live ownership or status across many teams |
| Copying project documentation into this home | Two copies soon disagree | Readers cannot open the source repositories |
| YAML descriptors | Node.js has no built-in YAML reader, so it adds a dependency | You already keep YAML. Use an adapter. |
| Guessing names from punctuation | It hides collisions | We would not bring this back |

## Remove what you do not need

### Remove the example

Delete `apps/day-log/`, `domains/reporting.md` and `tests/apps-day-log.test.mjs`. Remove the Day Log row from `CATALOG.md` and the links to these pages in `START.md` and this guide. With a central list, also delete the `day-log` entry from `apps/apps.json`. If you generate the list, run `generate`. Then run `check`, which names any link you missed. If you keep Day Log private notes, they are inside `apps/day-log/_private/`. Move them first, because deleting the folder deletes them too.

### Remove the tool

Delete `tools/catalog/`, `examples/catalog/`, `tests/apps-catalog.test.mjs` and `tests/apps-home.test.mjs`. The app pages and the catalog are plain Markdown and keep working.

### Remove an app

Move anything you need out of its `_private/` folder, then delete `apps/<key>/`. For a handwritten list, delete its catalog row. For a central list, delete its entry from `apps/apps.json` and run `generate`. For per-app files, just run `generate`. Finish with `check`.

## Where these ideas come from

- [GitLab runbooks](https://gitlab.com/gitlab-com/runbooks/-/blob/3b4b0ef0b5b54cd6c36a8e8a279cd71e381967d4/docs/README.md) keep one folder per service, and their [generator](https://gitlab.com/gitlab-com/runbooks/-/blob/3b4b0ef0b5b54cd6c36a8e8a279cd71e381967d4/scripts/generate-docs) replaces only a marked block. We borrowed both ideas. In that revision, 27 of the 103 links we checked from the main README into its documentation folders were dead, which is why the link check comes first here.
- [GOV.UK's repository list](https://github.com/alphagov/govuk-developer-docs/blob/72c03679f71f917b3cc39d98e0ea7ad00e2a7c4f/data/repos.yml) is central, while the documentation stays with each project. We kept that split. Their list also names private repositories. This one must not.
- [Backstage](https://backstage.io/docs/features/software-catalog/) describes small metadata files kept with the code. The per-app file borrows the idea without the service.

The code and text here are original.
