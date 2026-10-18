# CVEM Security Lab

Intentionally vulnerable, local-only Docker target for testing the CVEM DAST
workflow. It contains reflected XSS, stored XSS, SQL injection in search, and
SQL injection in login. It uses an in-memory SQLite database, so restarting the
container resets the lab data.

## Run

```cmd
docker compose up -d --build
```

Open `http://127.0.0.1:8099/`. Compose binds only to loopback. Stop it with:

```cmd
docker compose down
```

## CVEM setup

Register this as an asset with URL `http://127.0.0.1:8099` when CVEM and ZAP run
on the host. If the scanner runs in a container, use the container-reachable
host address appropriate to that Docker environment instead; do not authorize
the entire internet.

Recommended first run: Passive DAST. The active endpoints are deliberately
vulnerable and may produce exploit evidence, but this lab must never be exposed
to a public interface or used against systems without authorization.
