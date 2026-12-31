---
title: The secret scanner passed, so it is safe to publish
verdict: adapt
authority: recommendation
why: Scanners know the shape of common keys and not your private facts
do: Run one before each push and still read the change as a stranger
checked: 2026-12-31
related: delete-instead-of-revoke, ignored-folder-as-vault
---

## Why it is tempting

A green tick from a security tool is comforting.

## Bad example

The scanner finds no keys. The screenshot shows a customer's name in a browser tab.

## Good example

The scan runs on the outgoing commits. Then a person opens the rendered page and the image, and reads the branch name and commit messages.

## Better idea

Block before the push, because after it the only real cure is replacing the key. Test the setup with a fake key that has a real format.

## Reconsider when

It raises so many false alarms that people skip it. Narrow the rules instead of removing the check.

## Sources

- [GitHub, Push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection). Stops a recognised secret before it reaches the repository. <!-- check: blocks pushes that contain secrets before they reach your repository -->
- [Gitleaks](https://github.com/gitleaks/gitleaks). An open-source scanner that runs locally, including before a commit. <!-- check: baseline with issues that can be ignored -->
