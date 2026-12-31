# Check that a changed export keeps outside edits

Someone corrects `Minuta.md` in their own editor, then changes **My notes** in the app. Their correction should still be there. Run this check after changing the export format or its headings.

**You need** a Minuta checkout on Windows, PowerShell 7 and the [build tools](https://github.com/kamkie/minuta/blob/main/docs/DEVELOPMENT.md#build-on-windows). The tests use invented meetings and make no provider calls. The first release build can take several minutes.

## Run the tests

From the root of the Minuta checkout:

```powershell
New-Item -ItemType Directory -Force _scratch, target | Out-Null
cargo test --locked --release --bin minuta store::tests::
```

The export tests write to `_scratch`, so create it first. Expect every test to pass. These two describe the promise most directly.

| Test | What it protects |
| --- | --- |
| `manual_export_round_trip_preserves_external_edits_and_line_endings` | A changed note replaces only the note. Text edited elsewhere and Windows line endings stay. |
| `only_selected_answers_reach_the_export_and_manual_edits_survive` | A private answer reaches the file only when selected. |

## Try it by hand

A development build opens the same meetings and settings as your installed Minuta. Use an invented **Private meeting**, so editing its notes sends nothing to a provider, and leave your real meetings closed.

1. Build your change, close any other Minuta window and open an invented meeting that has a saved `Minuta.md`. **Meeting files** opens its folder. Keep a copy of the file.
2. In your editor, change one sentence in the summary and save.
3. In Minuta, change **My notes**. Reopen `Minuta.md`.
4. Compare it with your copy. The summary has your sentence and the notes section has the new note. Nothing else moved.

## If it fails

- **The summary went back to its old text.** The export was rebuilt instead of patched. Start at `save_manual` and `patch_manual` in [store.rs](https://github.com/kamkie/minuta/blob/main/src/store.rs).
- **The note did not reach the file.** Check whether you edited the header or the cost section. Minuta leaves the file alone when it no longer recognizes those parts.
- **Only a Polish or an English file fails.** Compare the headings for both languages. Older exports can use either.

To recover, restore your copy of `Minuta.md`. Add the failing text to the first test above so the case stays covered.

Last run: December 31, 2026, at [7fff8d9](https://github.com/kamkie/minuta/tree/7fff8d94bb659af161afa9b3e0673f1749f9a109). All 12 tests passed. The steps by hand have not been run yet.

[Minuta](../../README.md)
