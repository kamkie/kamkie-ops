# Choose your toolkit

Start with Node.js 20+ and a Git checkout. Run this from the repository root.

```sh
node tools/picker/index.mjs
```

Open the printed HTML path in a browser. The first page is `.tmp/picker.html`. Later runs create numbered pages. Each works offline, including search and side-by-side previews.

Choose **Download kit** to get a ZIP containing the selected files in their original directories and a reusable `selection.json` at the root. Unzip it into an empty folder to edit the files. The kit reflects the moment the page was generated.

## Pick a starting point

The starter selection follows an export problem from the project guide to the check. **Selected** shows just these items. Switch it off to browse everything. Pick a preset to replace the selection, then add or remove individual options.

- Compare `workflows/short.md` and `workflows/full.md` by choosing **Compare** on each. You can change the search between picks. Use **Preview** to read one file.
- Choose **Rejected** to see why each practice was turned down and what to try instead. Cards and the terminal list distinguish recommendations from the owner's decisions. The **rejected**, **keep**, **adapt** and **defer** presets collect cards by verdict.
- Use command examples from the original checkout. **Download selection** saves a JSON list of paths. Move it to `.tmp/selection.json` and run the following command to copy the current files into a fresh directory.

```sh
node tools/picker/index.mjs --load .tmp/selection.json --copy .tmp/kit
```

## Work from a terminal

```sh
node tools/picker/index.mjs --list --search export
node tools/picker/index.mjs --preset starter --drop templates/project.md --add templates/project-starter --save .tmp/my-kit.json
node tools/picker/index.mjs --load .tmp/my-kit.json --copy .tmp/my-kit
node --test .tmp/my-kit/templates/project-starter/report.test.mjs
```

Use a new filename and an existing parent directory for each output. Generating the first page creates `.tmp/`. `--list` shows presets, paths and selected items marked `[x]`. Search filters the display only. Start from `none` for a blank selection. Repeat `--add` and `--drop` as needed. Drops apply last. Use `--load .tmp/my-kit.json` alone to reopen your picks in a new page.

## Customize and remove

When you delete or rename files, the next page skips missing paths. Stage new paths to include them. If a saved selection names removed options, the command lists them together. Repeat `--drop PATH` for each one while loading the selection.

The [catalog reader](../../tools/picker/catalog.mjs) discovers Git-tracked paths, including staged additions, and reads current working files. The page embeds all selectable files, including local edits. Keep personal notes in ignored locations. Generate a new page after changing the checkout. Unknown selection paths fail before copying.

A directory choice includes its tracked supporting files, excluding hidden paths, `local` and `_private`. A document choice copies one file. References to other folders can still point outside your selection. For a self-contained client project, use the [profile exporter](profiles.md).

Edit your copy freely. Remove an option from the selection with **×**, then export again to a fresh directory. Delete the generated page, JSON and spare copies when finished. No instructions are installed.
