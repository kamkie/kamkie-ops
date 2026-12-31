# Exchange rates

`createRates(fetchRate, now)` returns `getRate(currency)`. A successful answer is reused for ten minutes. A failed lookup is reported to its caller, and the next call asks the provider again.

Run the checks with `npm test`.
