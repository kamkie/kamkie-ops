# Check the pagination contract on one backend

Version 1 of the bookmark list uses page numbers. Version 2 uses a cursor, so a bookmark added while someone is reading must not repeat or hide another. Run this check after changing a list query or adding a backend.

**You need** a Stackverse checkout, Docker, Node.js with Yarn through Corepack, and the toolchain of the backend you are testing. The example uses the [Go backend](https://github.com/kamkie/stackverse/blob/main/backends/go/README.md). Ports 5432, 8080 and 8180 must be free.

The tests create bookmarks. The commands below use a separate Compose project, so the database you normally use stays untouched. Check that `BACKEND_URL` and `KEYCLOAK_URL` are unset, or the tests will write to whatever they point to.

## Run it

In the first terminal, from the root of the checkout:

```sh
docker compose -p stackverse-pagination-check up -d --wait postgres keycloak
cd backends/go
go run ./cmd/backend
```

In a second terminal, from the root of the checkout, wait until <http://localhost:8080/readyz> answers. Then run one of these.

```sh
./scripts/conformance.sh -g pagination
```

```powershell
./scripts/conformance.ps1 -g pagination
```

Expect seven passing tests.

## Read a failure

| Failing test | Look at |
| --- | --- |
| `v2 cursors are stable under concurrent inserts` | The cursor's sort. It needs a unique second field, because two bookmarks can share a time. |
| `v2 walks all items through opaque cursors…` | The comparison at the page boundary. A skipped item and a repeated one usually come from the same line. |
| `every v1 listing response carries the three deprecation headers` | The response headers, not the query. |
| `a malformed cursor is a 400 problem, not a 500` | Input validation before the query runs. |
| All seven | The setup. Check the backend's readiness and that Keycloak is running. |

Before changing a test, run the same command against a second backend. If that one passes, the contract still holds and the first backend needs the fix.

## Clean up

Stop the backend with Ctrl+C. Then remove the containers and the database made for this check.

```sh
docker compose -p stackverse-pagination-check down -v
```

`-v` deletes data. Keep the `-p` name, or the command will remove your usual Stackverse database.

Last run: December 31, 2026, Go backend on Windows, at [ece54a8](https://github.com/kamkie/stackverse/tree/ece54a88c0b6fcdf2b0badd7f42b3ff558570f88). Seven tests passed.

[Stackverse](../../README.md)
