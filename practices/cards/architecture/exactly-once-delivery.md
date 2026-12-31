---
title: Rely on the message arriving exactly once
verdict: reject
authority: recommendation
why: After a lost reply, the sender cannot know whether the work was done
do: Allow repeats and make the second one harmless
checked: 2026-12-31
related: dual-write, retry-immediately
---

## Why it is tempting

The vendor's page says "exactly once", and handling repeats complicates the code.

## Bad example

The payment succeeds and the reply is lost. The app sends it again. The visitor pays for the same berth twice.

## Good example

The app creates `booking-7c21-pay` before the first attempt and sends it each time. The service stores the key with the result and returns that result on the second call.

## Better idea

Test the lost reply directly. Let the service finish, drop the response, retry, then count the payments.

## Reconsider when

The effect and the record of it live in one database transaction. Repeats are then impossible within that database only.

## Sources

- [You Cannot Have Exactly-Once Delivery](https://bravenewgeek.com/you-cannot-have-exactly-once-delivery/). Explains the limit, and what vendors usually mean. <!-- check: why is exactly-once delivery impossible -->
- [Stripe, Idempotent requests](https://docs.stripe.com/api/idempotent_requests). A real example, including how long keys are kept. <!-- check: you can safely repeat the request without risk of creating a second object -->
