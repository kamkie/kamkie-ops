---
title: Let each developer configure line endings
verdict: reject
authority: recommendation
why: The same file differs by machine, and scripts fail only for some people
do: Put the rule in .gitattributes and test a fresh clone
checked: 2026-12-31
related: two-systems-one-clone, mixed-cleanup-and-behavior
---

## Why it is tempting

It is one personal setting, and most editors cope.

## Bad example

`deploy.sh` is checked out on Windows with CRLF. In a Linux container it fails with an error that mentions an interpreter and an invisible character.

## Good example

```text
* text=auto
*.sh text eol=lf
*.ps1 text eol=crlf
```

The rule travels with the repository, and every clone gets it.

## Better idea

Convert existing files in one commit that does nothing else. Then clone on both systems and run the script, because looking at it shows nothing.

## Reconsider when

The repository holds only files that no program executes or compares.

## Sources

- [gitattributes](https://git-scm.com/docs/gitattributes). Documents the text and eol attributes with an example. <!-- check: use a specific line-ending style in the working tree -->
