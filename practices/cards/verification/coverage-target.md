---
title: A coverage percentage as the quality gate
verdict: reject
authority: recommendation
why: People reach the number without checking the result
do: Read the uncovered lines in a change and add the check that would catch a real failure
checked: 2026-12-31
related: prove-the-check-can-fail, agent-writes-its-own-proof
---

## Why it is tempting

One number is easy to enforce and looks objective on a dashboard.

## Bad example

The gate asks for 85%. A test calls `exportDays()` and asserts nothing. Coverage rises to 86%, and the last day is still missing.

## Good example

The coverage report shows that the "end before start" branch never ran. The contributor adds that case and asserts the message a user would see.

## Better idea

Show coverage of the changed lines as information in the review. Ask one question about each gap: what would a user notice if this line were wrong?

## Reconsider when

A team inherits code with no idea which parts are tested. A temporary floor can stop it getting worse while they learn.

## Sources

- [Test Coverage](https://martinfowler.com/bliki/TestCoverage.html). Good for finding untested code, poor as a grade. <!-- check: of little use as a numeric statement of how good your tests are -->
- [Code Coverage Best Practices](https://testing.googleblog.com/2020/08/code-coverage-best-practices.html). Google finds coverage useful and warns about chasing 100%. <!-- check: leads to a false sense of security -->
