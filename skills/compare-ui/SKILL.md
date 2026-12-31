---
name: compare-ui
description: "Compare two rendered versions under controlled conditions and locate meaningful differences."
---

# Check visual and interaction parity

Choose the route, fixture, browser, viewport, pixel ratio, theme, locale, fonts and accessibility settings. Use matched builds. Wait for data and fonts, capture the same stable state twice and inspect ordinary variation.

Compare baseline and candidate side by side for normal, empty, long text and error states. For exact parity, align images at native resolution and inspect a difference overlay. Record regions excluded and why. For functional parity, compare focus order, names, selection, scroll and final action result.

Trace a visible difference to geometry, content or timing. Recheck after the smallest fix and reopen the captures. Deliver the reproduction steps, intended differences, remaining discrepancies and environment coverage.

## Worked case

A compact toolbar matches at desktop width. With long labels on a narrow device the export button moves below a clipped container. Tab to it, verify focus visibility and open the result. Add a check at the width where wrapping begins.

## What could fool you?

Masking the whole list to hide timestamps also masks clipped rows. Freeze the clock or isolate the timestamp. Repeat with motion enabled if the reported issue happens during a transition.
