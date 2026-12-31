---
title: Leave old feature flags in place, just in case
verdict: reject
authority: recommendation
why: Dead paths stay runnable long after people forget what they do
do: Give every temporary flag an owner and a removal date when you add it
checked: 2026-12-31
related: long-lived-branches, config-change-everywhere-at-once
---

## Why it is tempting

Removing a flag is work with no visible result, and the old path might be needed again.

## Bad example

Harbor Bookings has 41 flags. `legacyRefund` has been off for three years. A new release reuses the name, one server still runs the old code, and refunds go out twice.

## Good example

The flag `new-search` is added with an owner and the date 1 March. On that date a failing check asks for one of two pull requests: delete the old path, or set a new date with a reason.

## Better idea

Separate two kinds. A release flag is temporary and must die. An operational switch, such as "stop accepting bookings", is permanent, documented and tested regularly.

## Reconsider when

The flag is a real product setting that customers choose. Then name it, document it and test both values.

## Sources

- [SEC on Knight Capital](https://www.sec.gov/newsroom/press-releases/2013-222). Code that was not meant to be used was triggered by a deployment, and over 4 million orders went out in 45 minutes. <!-- check: Although this function was not meant to be used, Knight left it in the router -->
- [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html). Treats flags as stock that costs something to hold. <!-- check: work to keep that inventory as low as possible -->
