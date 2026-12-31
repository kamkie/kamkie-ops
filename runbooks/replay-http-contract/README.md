# Replay a conditional HTTP request

A report changes from Draft to Published. The API maintainer and UI maintainer need to distinguish a stale response from a stale view. Use a disposable report, a client that exposes HTTP headers and an editable provider fixture. The sample contract revalidates every read and shows Unavailable on outage.

## By hand

1. Start with an empty client cache. Read `GET /report`. Save the body and ETag. Send the latest tag in `If-None-Match` on each subsequent request.
2. Change only the condition in each row. Compare the raw response and displayed text separately.

   | Condition | Wire result | Client view |
   | --- | --- | --- |
   | Initial | 200, tag "1", Draft | Draft |
   | Same report | 304, tag "1", empty body | Draft |
   | Publish | 200, tag "2", Published | Published |
   | Simulate outage | 503, no-store | Unavailable |
   | Restore provider | 304, tag "2", empty body | Published |

3. Save the first disagreement, request tag and provider and client revisions. A 304 after publishing suggests a stale validator. A fresh body with an old view points to client state. If there was no request, inspect the application cache. Reset the fixture and clear the test client's cache.

## With Node 20+

Run at the checkout root. A temporary loopback server and a small client exchange real HTTP. The script closes the server at the end. The first command succeeds. The next three fail on status, view and missing tag respectively.

```sh
node runbooks/replay-http-contract/run.mjs
node runbooks/replay-http-contract/run.mjs stale-tag
node runbooks/replay-http-contract/run.mjs stale-view
node runbooks/replay-http-contract/run.mjs lost-header
```

A mocked 304 tests rendering quickly. It can still pass if the provider never sends an ETag. This replay covers the synthetic pair. To claim browser compatibility, repeat the table through the project's browser and actual provider, recording which layer supplied each response.

[HTTP conditional requests](https://www.rfc-editor.org/rfc/rfc9110#section-13) · [HTTP caching](https://www.rfc-editor.org/rfc/rfc9111)
