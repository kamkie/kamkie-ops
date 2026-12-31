---
title: Rewrite the old system from scratch
verdict: reject
authority: recommendation
why: Old code holds years of small corrections that nobody listed
do: Replace one user-visible slice at a time and keep the old path until the new one is proven
checked: 2026-12-31
related: compare-old-and-new-paths, expand-then-contract
---

## Why it is tempting

The old code is unpleasant, and a clean design is already on the whiteboard. Reading code is harder than writing it.

## Bad example

Harbor Bookings is rewritten over nine months. At launch, bookings that cross a daylight-saving change are an hour off. The old code had an odd-looking line for exactly that.

## Good example

The team moves the price quote first. Both versions answer the same requests for two weeks, differences are explained, then the old quote code is deleted. Bookings come next.

## Better idea

Before replacing a slice, collect the strange lines and ask what each one protects. Every answer becomes a test the new version has to pass.

## Reconsider when

The old system is small enough to describe with a complete set of examples, or its platform is about to disappear.

## Sources

- [Things You Should Never Do, Part I](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/). The classic argument, using the Netscape rewrite. <!-- check: They decided to rewrite the code from scratch -->
- [Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html). Describes gradual replacement, and why "do exactly what the old one did" is a trap. <!-- check: a gradual approach to legacy modernization -->
