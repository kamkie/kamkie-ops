---
title: Contract tests between every pair of services
verdict: adapt
authority: recommendation
why: They help when both teams run them, and become homework when only one does
do: Use them where you know every consumer and the provider will run the check
checked: 2026-12-31
related: mock-the-boundary, expand-then-contract
---

## Why it is tempting

They promise the confidence of end-to-end tests at the price of unit tests.

## Bad example

A public weather feed gets a contract test. Its owner never sees the file, changes a field, and the contract stays green while the app breaks.

## Good example

Harbor's web app and booking service belong to neighbouring teams. The app states the four fields it reads, and the service runs that file before each release.

## Better idea

Start with one saved response checked by both sides in their own test suites. Add a broker or a tool when keeping copies in step becomes the actual problem.

## Reconsider when

A provider outside your organisation agrees to run your contract, or a third consumer appears.

## Sources

- [What is Pact good for?](https://docs.pact.io/getting_started/what_is_pact_good_for). The tool's own list of situations where it does not fit. <!-- check: where the team maintaining the other side of the integration will not also be using Pact -->
