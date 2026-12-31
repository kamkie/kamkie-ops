# Exchange rates

`createRates(fetchRate, now)` returns `getRate(currency)`. `fetchRate` has its own timeout, so it always succeeds or fails. A successful answer is reused for ten minutes after it arrives. A failed lookup is reported to its caller, and the next call asks the provider again.

Run the checks with `npm test`.
