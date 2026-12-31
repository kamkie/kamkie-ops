---
title: Retry failing tests until they pass
verdict: reject
authority: recommendation
why: A real defect that fails one time in three also turns green
do: Report a pass after a retry as its own result and give it an owner
checked: 2026-12-31
related: fixed-sleep-in-tests, prove-the-check-can-fail
---

## Why it is tempting

The pipeline goes green without anyone being interrupted, and most failures really are noise.

## Bad example

Harbor Bookings retries each test three times. Two people can book the same berth when requests overlap. The test catches it in a third of runs, and the pipeline has been green for a month.

## Good example

One retry is allowed. "Passed on retry" appears in the summary with the first failure attached. The third such result in a week opens an issue with a named owner.

## Better idea

Rerun the suspicious test 50 times on the same revision before calling it noise. Then look for shared data, the clock or ordering. Any of those could also hurt a user.

## Reconsider when

The failure comes from an outside service you cannot control. Retry that call, not the whole test.

## Sources

- [Flaky Tests at Google](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html). About 1.5% of runs were flaky, and people learned to ignore real failures. <!-- check: It is quite common to ignore legitimate failures in flaky tests -->
- [Playwright, Retries](https://playwright.dev/docs/test-retries). Reports a test that passes on retry as flaky rather than passed. <!-- check: tests that failed on the first run, but passed when retried -->
