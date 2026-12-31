# Check the pagination contract on one backend

Version 1 of the bookmark list uses page numbers. Version 2 uses a cursor, so a bookmark added while someone is reading must not repeat or hide another. Run this check after changing a list query or adding a backend.

**You need** a Stackverse checkout, Docker, Node.js with Yarn through Corepack, and the toolchain of the backend you are testing. The example uses the [Go backend](https://github.com/kamkie/stackverse/blob/main/backends/go/README.md). Ports 5432, 8080 and 8180 must be free.

**The tests create bookmarks, so check where they will go.** A separate Compose project isolates only the containers. The backend follows `DB_HOST` and the other `DB_*` settings, and the tests follow `BACKEND_URL` and `KEYCLOAK_URL`. A value left in your shell could send test data to another database. The steps below clear or set each of these in shells you close afterwards.

## Run it

Use Bash or PowerShell for both terminals, starting each from the root of the checkout.

### Terminal 1: database and backend

The project name is new each time. The backend starts only if the database and Keycloak started.

```sh
bash --noprofile --norc
unset DB_HOST DB_PORT DB_NAME DB_USER DB_PASSWORD PORT OIDC_ISSUER_URI OIDC_JWKS_URI SEED_MESSAGES_DIR
project="stackverse-pagination-$(date +%s)-$$"
docker compose -f compose.yaml -p "$project" up -d --wait postgres keycloak && (cd backends/go && go run ./cmd/backend)
```

```powershell
pwsh -NoProfile
'DB_HOST','DB_PORT','DB_NAME','DB_USER','DB_PASSWORD','PORT','OIDC_ISSUER_URI','OIDC_JWKS_URI','SEED_MESSAGES_DIR' | ForEach-Object { Remove-Item "Env:$_" -ErrorAction Ignore }
$project = "stackverse-pagination-$([guid]::NewGuid().ToString('N'))"
docker compose -f compose.yaml -p $project up -d --wait postgres keycloak && Push-Location backends/go && go run ./cmd/backend
```

If a port is taken, stop here and go to [Clean up](#clean-up). Another Stackverse may be using it. Continue only while this backend is still running in terminal 1. An answer on port 8080 alone could come from a different one.

### Terminal 2: tests

Wait until <http://localhost:8080/readyz> answers.

```sh
BACKEND_URL=http://localhost:8080 KEYCLOAK_URL=http://localhost:8180 ./scripts/conformance.sh -g pagination
```

```powershell
pwsh -NoProfile
$env:BACKEND_URL = 'http://localhost:8080'
$env:KEYCLOAK_URL = 'http://localhost:8180'
./scripts/conformance.ps1 -g pagination
exit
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

In terminal 1, stop the backend with Ctrl+C. Then remove the containers and the database made for this check, and close the shell.

```sh
docker compose -f compose.yaml -p "${project:?Set the project name first}" down -v
exit
```

```powershell
if ($project) { Set-Location (git rev-parse --show-toplevel); docker compose -f compose.yaml -p $project down -v } else { 'Set $project first' }
exit
```

`-v` deletes data. Without the project name, Compose would choose your usual Stackverse database, so both commands stop if the name is missing. If you closed the shell, find the name with `docker compose ls --all`.
Last run: December 31, 2026, Go backend on Windows, at [ece54a8](https://github.com/kamkie/stackverse/tree/ece54a88c0b6fcdf2b0badd7f42b3ff558570f88). Seven tests passed from PowerShell and from Git Bash. Both runs started with `DB_*`, `PORT`, OIDC and test URL settings pointing elsewhere, and a second database on port 15432 stayed empty.

[Stackverse](../../README.md)
