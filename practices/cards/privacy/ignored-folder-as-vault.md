---
title: It is in .gitignore, so it is private
verdict: reject
authority: recommendation
why: The file is still copied, screenshotted, uploaded and read by tools
do: Use an ignored folder for convenience and a secret store for secrets
checked: 2026-12-31
related: delete-instead-of-revoke, clean-to-reset
---

## Why it is tempting

The file never shows up in `git status`, so it feels handled.

## Bad example

`.env` was committed once and ignored later. Git keeps tracking it, and the next `git commit -a` publishes the new password.

## Good example

`git ls-files .env` shows that it is tracked. The maintainer runs `git rm --cached .env`, replaces the password and moves it to the system's credential store.

## Better idea

Check both facts for every private path: `git check-ignore -v <path>` says a rule matches, and `git ls-files <path>` should print nothing.

## Reconsider when

The content is harmless if published, such as scratch notes about invented data.

## Sources

- [gitignore](https://git-scm.com/docs/gitignore). States that ignore rules do not affect tracked files. <!-- check: Files already tracked by Git are not affected -->
