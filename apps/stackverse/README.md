# Stackverse

Stackverse is one bookmark manager built many times. Every backend, gateway and frontend follows the same contract, so you can swap one for another.

Source: [kamkie/stackverse](https://github.com/kamkie/stackverse)

## Where to look

| What are you changing? | Start in the project |
| --- | --- |
| A rule every implementation must follow | [Functional spec](https://github.com/kamkie/stackverse/blob/main/docs/SPEC.md) and [OpenAPI contract](https://github.com/kamkie/stackverse/blob/main/spec/openapi.yaml) |
| One implementation | Its own folder under [backends](https://github.com/kamkie/stackverse/blob/main/backends/README.md), [gateways](https://github.com/kamkie/stackverse/blob/main/gateways/README.md) or [frontends](https://github.com/kamkie/stackverse/blob/main/frontends/README.md) |
| What may differ between stacks | [Invariants](https://github.com/kamkie/stackverse/blob/main/docs/INVARIANTS.md) |
| Run, seed or test a stack | [Running guide](https://github.com/kamkie/stackverse/blob/main/docs/RUNNING.md) |

A contract change affects every implementation. If only one backend fails, fix that backend and leave the contract alone.

## Runbooks

- [Check the pagination contract on one backend](runbooks/check-pagination-contract/README.md)

[Catalog](../../CATALOG.md)
