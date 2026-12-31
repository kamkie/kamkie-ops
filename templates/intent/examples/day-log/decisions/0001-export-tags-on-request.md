# Export tags only on request

**Status** Accepted · **Date** 2026-02-12 · **Decided by** Export maintainer

## Why we had to choose

People want tags in their exported entries. Day Log 1.x imports only files with exactly three columns, and we still support it. Tags can also say more about a person than they want to share.

## Decision

Tags are left out unless the person selects them for that export. The app doesn't remember the choice for the next one.

## Alternatives

- **Always export tags.** One format is simpler to explain and test. Every new export would fail in Day Log 1.x, and people could share private tags without noticing.
- **Remember the choice.** This saves a click for people who always want tags. Someone could forget about it and share tags months later.

## What follows

Normal exports keep working everywhere. We have to test two formats, and people who always want tags make one extra choice each time.

## Reconsider when

Day Log 1.x is no longer supported, or people who export often tell us that the extra choice gets in their way.
