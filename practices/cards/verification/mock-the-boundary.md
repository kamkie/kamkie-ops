---
title: Mock another system and call the integration tested
verdict: reject
authority: recommendation
why: The mock repeats your assumption about the other side
do: Test your logic with a fake, and test the assumption against the real thing
checked: 2026-12-31
related: contract-tests, snapshot-everything
---

## Why it is tempting

Mocks are fast and reliable, and they can return any error you like.

## Bad example

The mock payment service returns `{"status": "ok"}`. The real one returns `"OK"`. All 40 tests pass, and every real payment is shown as failed.

## Good example

A small wrapper owns the call. The app's tests use a fake wrapper. One separate test sends a real request to the provider's test environment and checks the exact response.

## Better idea

Record the date and version of the real response behind each fake. A fake with no origin is a guess.

## Reconsider when

The other side has no test environment. Use a recorded response, say so in the test name and check the first real call after release.

## Sources

- [Don't Mock Types You Don't Own](https://testing.googleblog.com/2020/07/testing-on-toilet-dont-mock-types-you.html). Suggests real code first, then a wrapper you own. <!-- check: create a wrapper class that calls the type -->
