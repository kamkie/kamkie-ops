---
title: Wait three seconds, then check
verdict: reject
authority: recommendation
why: The wait is too short on a slow machine and wasted on a fast one
do: Wait for the event or text that shows the work is done
checked: 2026-12-31
related: retry-until-green
---

## Why it is tempting

It fixes the failing test in one line, and three seconds sounds generous.

## Bad example

```js
await page.waitForTimeout(3000);
expect(await page.textContent('#status')).toBe('Saved');
```

On a busy build machine saving takes four seconds.

## Good example

```js
await expect(page.getByRole('status')).toHaveText('Saved');
```

It continues as soon as the text appears, and fails with a useful message if it never does.

## Better idea

If there is nothing to wait for, the user cannot tell either. Add the missing "Saved" message and both problems disappear.

## Reconsider when

Time itself is what you are testing, such as a session that expires. Move a fake clock instead of waiting.

## Sources

- [Playwright, waitForTimeout](https://playwright.dev/docs/api/class-page#page-wait-for-timeout). The method is discouraged by the tool that provides it. <!-- check: Tests that wait for time are inherently flaky -->
