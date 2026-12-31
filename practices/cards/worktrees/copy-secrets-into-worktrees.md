---
title: Copy ignored files into every new worktree
verdict: adapt
authority: recommendation
why: Every copy is one more secret to forget and one more setting to go stale
do: Read private files from the primary checkout and copy only named harmless ones
checked: 2026-12-31
related: mirrored-private-folders, ignored-folder-as-vault
---

## Why it is tempting

The app needs `.env` to start, and a copy fixes it in a second.

## Bad example

Eight worktrees have eight copies of `.env`. The password changes, five are updated, and two of the rest are on a shared disk.

## Good example

The start command finds the primary checkout and reads its settings there. One file, `ports.local.json`, is copied because the tool insists on having it nearby.

## Better idea

Print which file supplied each setting at startup. Most "works in the other worktree" puzzles end there.

## Reconsider when

The tool can only read a file beside the code. Copy that file, with test-only values.

## Sources

- [Claude Code, Worktrees](https://code.claude.com/docs/en/worktrees). Describes the copy list, and warns that ignored files can be lost on exit. <!-- check: Your gitignored files, such as .env , don't count, so you can lose them at exit -->
