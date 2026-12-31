# Webhook delivery

`DELIVERY_TIMEOUT_SECONDS` is a number from 0.1 to 300 and defaults to 30. Deployment checks reject anything else before the service starts. `sendWebhook` gives up after that time. A delivery without an answer becomes due again once the same time has passed since its last attempt.

- `src/settings.mjs` reads the environment.
- `src/send.mjs` sends one request.
- `src/retry.mjs` picks the deliveries to repeat.

Run the checks with `npm test`.
