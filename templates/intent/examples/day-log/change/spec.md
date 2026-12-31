# Spec · Tags in the export

**Status** Accepted · **Decided by** Export maintainer · **Updated** 2026-02-12

This describes what people and other systems will see for the [intent](intent.md).

## Behavior

| Given | When | Then |
| --- | --- | --- |
| Entries with and without tags | Export without selecting tags | The file has `id,date,text`, exactly as before |
| The same entries | Export with tags | A fourth column, `tags`, holds the tags separated by spaces |
| An entry without tags | Export with tags | The cell is empty |
| An entry whose tag contains a space | Export with tags | The export stops and names the entry. No file is produced. |

## Compatibility and data

| File | Day Log 1.x | Day Log 2 |
| --- | --- | --- |
| Without tags | Imports as before | Imports as before |
| With tags | Refuses the file and names the columns | Imports the tags |

Tags can be private. The export dialog says that the file will contain them.

## Decisions

Tags are left out unless the person selects them for that export. The [decision record](../decisions/0001-export-tags-on-request.md) explains the alternative.

Tags are separated by spaces, because a tag can't contain one. A comma would also work with CSV quoting, but is harder to read in a cell. This is easy to change before release and hard afterwards.

## Open questions

None.

Next, [plan the work](plan.md).
