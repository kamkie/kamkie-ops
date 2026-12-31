---
title: Use a third-party CI action by its version tag
verdict: reject
authority: recommendation
why: The owner, or a thief, can move the tag to different code
do: Pin the full commit and let a bot propose updates
checked: 2026-12-31
related: unreviewed-skill, floating-versions, long-lived-cloud-key
---

## Why it is tempting

`@v4` is readable and receives fixes automatically.

## Bad example

`uses: example/changed-files@v4` runs in a job that holds a publishing key. The tag is moved to code that prints the key into the log.

## Good example

```yaml
- uses: example/changed-files@2f1c0e7b6a5d4c3b2a190817263544f5e6d7c8b9 # v4.2.1
```

A bot proposes the next version, and someone reads the difference.

## Better idea

Better still, use three lines of shell instead of an action where that is enough. Give the job no secrets it does not need.

## Reconsider when

The action belongs to your own organisation and its tags are protected.

## Sources

- [GitHub, Secure use](https://docs.github.com/en/actions/reference/security/secure-use). Recommends full commit pins and explains the exception. <!-- check: Pin actions to a full-length commit SHA -->
- [CISA, tj-actions compromise](https://www.cisa.gov/news-events/alerts/2025/03/18/supply-chain-compromise-third-party-tj-actionschanged-files-cve-2025-30066-and-reviewdogaction). A widely used action exposed secrets in March 2025. <!-- check: The supply chain compromise allows for information disclosure of secrets -->
