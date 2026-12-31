---
title: Catch the error and carry on with a default
verdict: reject
authority: recommendation
why: The program keeps running and now nobody knows its answer is wrong
do: Handle errors you can name and let the others stop the operation
checked: 2026-12-31
related: exit-code-means-success, tolerant-reader-without-limit
---

## Why it is tempting

A crash looks bad. An empty list looks calm, and the page still loads.

## Bad example

```js
try { return await loadEntries(); } catch { return []; }
```

The server is down. Day Log shows "No entries yet", so the user believes a year of notes is gone.

## Good example

```js
try { return { entries: await loadEntries() }; }
catch (error) {
  if (error.code !== 'OFFLINE') throw error;
  return { entries: cached, staleSince: cachedAt };
}
```

The page shows saved entries and says when they were last updated.

## Better idea

Test the handler itself. Force the failure once and look at what the user sees. Code that runs only during trouble is the code nobody has watched run.

## Reconsider when

The value is decoration, such as an avatar. Use the default and count how often it happens.

## Sources

- [Simple Testing Can Prevent Most Critical Failures](https://www.usenix.org/conference/osdi14/technical-sessions/presentation/yuan). A study of 198 failures found most catastrophic ones could be prevented by simple tests of error handling. <!-- check: simple testing on error handling code -->
