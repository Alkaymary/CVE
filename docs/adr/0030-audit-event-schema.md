# ADR-0030 - One audit-event schema holds every request and response field

- Status: **accepted**
- Date: 2026-11-08
- Amends: ADR-0028
- Related: ADR-0016, ADR-0018, ADR-0029, `src/modules/audit/`

The operator opens one row and sees the whole act: who, when, from where, which
method, which endpoint, which path, which query, which headers, what body was sent,
what files were attached, what the server answered, and how it ended. Today that
answer does not exist in one place. This record defines that place.

The only values that are not stored in the clear are **secrets**. Every other field
is stored. A password, token, cookie or private key is replaced with `"<redacted>"`;
the key stays, so the auditor still sees that the field was present.

## Context

ADR-0028 records every API call but splits it: chained mutations in `audit_log`,
reads in `audit_trace`. Method and path hide in `metadata`. The body is never stored.
The product rejected that incompleteness: **all operational data of the call must
be on the row**.

## Decision

### 1. Canonical table: `audit_event`

One row per auditable occurrence. Reads, writes, auth failures, console inspects,
jobs and domain-bus events all land here. The application never updates or deletes
a row. PostgreSQL rejects `UPDATE` and `DELETE`.

`audit_log` and `audit_trace` become legacy sources: copied once, then append-frozen.
They are not dropped in this ADR.

### 2. Two integrity modes, same columns

- `chained` — mutations, auth, access, security, config, denied writes. `prev_hash` /
  `hash` / `hash_version = 4`.
- `observed` — successful reads and high-volume observations. Same envelope, no
  per-row hash. Monthly partitions. A daily chained `audit.observe.anchor` digests
  the observed set.

Operator queries ignore the mode. Evidence packs verify only `chained` rows.

### 3. Complete field catalog

Every column below is written when the value exists. Null means "this kind of act
had no such value" (a job has no HTTP method), never "we chose not to record it".

#### Identity and time

| Column | Type | Meaning |
| --- | --- | --- |
| `id` | bigserial | Row identity |
| `occurred_at` | timestamptz | When the act happened |
| `created_at` | timestamptz | When the row was written |
| `workspace_id` | int | Department; null = platform |
| `workspace_name` | varchar(120) | Name captured at write time |
| `integrity` | varchar(16) | `chained` \| `observed` |

#### Event

| Column | Type | Meaning |
| --- | --- | --- |
| `event_name` | varchar(64) | Stable key: `assets.update`, `auth.login` |
| `event_category` | varchar(16) | `read` `write` `auth` `access` `security` `config` `integration` `system` `domain` |
| `severity` | varchar(16) | `info` `notice` `warning` `critical` |
| `source` | varchar(16) | `api` `ui` `job` `sync` `webhook` `cli` `console` |
| `controller` | varchar(120) | Nest controller name |
| `handler` | varchar(120) | Nest handler method |
| `summary` | text | One sentence, no secrets |

#### Who

| Column | Type | Meaning |
| --- | --- | --- |
| `actor_user_id` | int | Account id; null if unknown |
| `actor_username` | varchar(32) | Captured at write time (attempted username on failed login) |
| `actor_display_name` | varchar(120) | Display name snapshot |
| `actor_type` | varchar(16) | `user` `console` `system` `integration` `anonymous` |
| `actor_realm` | varchar(16) | `app` `console` |
| `actor_role` | varchar(32) | Role snapshot |
| `on_behalf_of_user_id` | int | When a console operator acted for a member |
| `on_behalf_of_username` | varchar(32) | Snapshot |

#### HTTP request

| Column | Type | Meaning |
| --- | --- | --- |
| `http_method` | varchar(8) | `GET` `POST` `PATCH` `PUT` `DELETE` `HEAD` `OPTIONS` |
| `endpoint` | varchar(200) | Route pattern, e.g. `/api/assets/:id` |
| `request_path` | varchar(500) | Concrete path without query, e.g. `/api/assets/42` |
| `route_params` | jsonb | `{ "id": "42" }` |
| `query` | jsonb | Full query object after secret-key redaction |
| `query_string` | varchar(2000) | Raw query string with secret values replaced |
| `referer` | varchar(500) | `Referer` — the page or client that issued the call |
| `origin` | varchar(200) | `Origin` |
| `host` | varchar(255) | `Host` |
| `protocol` | varchar(16) | `http` / `https` |
| `ip_address` | varchar(45) | Remote address as seen by the process |
| `forwarded_for` | varchar(500) | `X-Forwarded-For` chain |
| `real_ip` | varchar(45) | `X-Real-IP` when present |
| `user_agent` | varchar(500) | Client |
| `accept` | varchar(200) | `Accept` |
| `accept_language` | varchar(100) | `Accept-Language` |
| `content_type` | varchar(100) | Request `Content-Type` |
| `content_length` | int | Declared body size |
| `request_headers` | jsonb | **All** headers; secret header *values* replaced, keys kept |
| `request_payload` | jsonb | **Full** parsed body after secret-key redaction |
| `request_payload_text` | text | Non-JSON body as text after redaction (XML, form) |
| `payload_bytes` | int | Original raw size |
| `payload_sha256` | varchar(64) | Hash of the raw body (does not reveal contents) |
| `payload_truncated` | boolean | True only if the body exceeded the 1 MiB store cap |
| `upload_files` | jsonb | `[{ field, name, type, size, sha256 }]` — bytes are not stored |

#### HTTP response

| Column | Type | Meaning |
| --- | --- | --- |
| `http_status` | int | Status code |
| `duration_ms` | int | Handler duration |
| `response_content_type` | varchar(100) | Response `Content-Type` |
| `response_bytes` | int | Response size |
| `response_headers` | jsonb | All response headers; `Set-Cookie` value redacted |
| `response_payload` | jsonb | Parsed JSON response after secret-key redaction |
| `response_payload_text` | text | Non-JSON response text after redaction |
| `response_truncated` | boolean | True only if the response exceeded the 1 MiB store cap |

#### Domain target

| Column | Type | Meaning |
| --- | --- | --- |
| `target_type` | varchar(32) | `asset` `user` `workspace` `finding` … |
| `target_id` | varchar(64) | Id at write time |
| `target_label` | varchar(200) | Human label snapshot (survives rename/delete) |
| `changes` | jsonb | `[{ field, before, after, redacted }]` — full field diffs, secrets redacted |

#### Result

| Column | Type | Meaning |
| --- | --- | --- |
| `outcome` | varchar(16) | `success` `failure` `denied` `partial` |
| `reason` | text | Human reason (break-glass, validation) |
| `error_class` | varchar(64) | Exception constructor only |
| `error_code` | varchar(64) | Stable application error code when one exists |

#### Correlation

| Column | Type | Meaning |
| --- | --- | --- |
| `request_id` | uuid | One id per HTTP call |
| `session_id` | varchar(64) | Session / jti snapshot, not the token |
| `parent_event_id` | bigint | When one act produced related rows |
| `correlation_id` | varchar(64) | Caller-supplied correlation when it is a UUID-like token |
| `ui_route` | varchar(300) | Frontend hash/route if sent as `X-CVEM-Route` |

#### Chain (chained rows only)

| Column | Type | Meaning |
| --- | --- | --- |
| `prev_hash` | varchar(64) | Previous chained hash in this department |
| `hash` | varchar(64) | This row |
| `hash_version` | int | `4` for new rows |

`hash_version = 4` covers the typed envelope including `payload_sha256` and
`http_status`. Copied `audit_log` rows keep versions 2 and 3; those hashes are
not recomputed.

#### Indexes

- `(workspace_id, occurred_at DESC)`
- `(actor_user_id, occurred_at DESC)`
- `(event_name, occurred_at DESC)`
- `(target_type, target_id, occurred_at DESC)`
- `(request_id)`
- `(ip_address, occurred_at DESC)`
- `(http_method, request_path, occurred_at DESC)`
- `(integrity, workspace_id, id)` for chain walks

No GIN on payload in this slice (display, not search).

### 4. Store everything except secrets

The sanitiser is the only writer of payload, query, headers and changes.

**Values replaced with `"<redacted>"` (key remains):**

- JSON/form keys matching (case-insensitive, nested): `password`, `pass`, `token`,
  `secret`, `authorization`, `cookie`, `apiKey`, `api_key`, `accessToken`,
  `refreshToken`, `jwt`, `totp`, `otp`, `recovery`, `privateKey`, `clientSecret`,
  `credential`, `connectionString`
- Header values: `Authorization`, `Cookie`, `Set-Cookie`, `Proxy-Authorization`,
  `X-Api-Key`

**Never stored as bytes:**

- File contents of uploads (name, type, size, SHA-256 of the bytes are stored)
- Raw JWT / session cookie strings (only `session_id` / jti)

**Size:** after redaction, request body and response body are each stored in full
up to **1 MiB**. Typical API JSON fits. Overflow sets the matching `*_truncated`
flag and keeps the SHA-256 of the raw body so the auditor still knows the exact
original.

**Exports** (CSV, JSON evidence pack, UI) use the same row. Nothing secret that
is forbidden in the table appears in an export.

### 5. One record per request

`AuditContextMiddleware` opens one `request_id`. The interceptor writes one
`audit_event` after success; the exception filter writes it on failure. If a
domain service already wrote the chained event for that id, the interceptor
fills the HTTP envelope on that same row.

Jobs and bus events (`event.sync.*`, `event.corpus.changed`) set `source` to
`job` or `sync` and leave HTTP columns null — they have no request.

### 6. Operator queries

Xeander hub unchanged: `#/audit` → department → users or assets.

- User: `GET /api/audit/events?workspaceId=&actorUserId=`
- Asset: `GET /api/audit/events?workspaceId=&targetType=asset&targetId=` plus
  rows whose `request_path` touches that id (`pathTouchesAsset`)
- Detail: `GET /api/audit/events/:id` returns every column above

Legacy `GET /api/audit` and `GET /api/audit/traces` stay one release as aliases.

### 7. Cut-over

1. Create partitioned `audit_event` (default partition first).
2. Copy `audit_log` → `integrity = 'chained'` (`action` → `event_name`,
   `metadata.path` → `request_path`, `metadata.method` → `http_method`).
3. Copy `audit_trace` → `integrity = 'observed'`.
4. Dual-write until every department chain verifies and counts match.
5. Switch readers. Stop writers to the old tables.
6. Do not drop old tables here.

A failed copy must not erase known history. Copied rows will have nulls for
envelope fields the old tables never had; new rows are complete.

## Considered options

| Option | Why rejected |
| --- | --- |
| Keep two tables | Operators still join; the rewrite does not happen. |
| Chain every GET | Serialises the department lock. Rejected in ADR-0028. |
| Omit the body | Product requires the uploaded data. |
| Store passwords and tokens in the clear | They would live in backups, replicas and evidence packs. |
| Store raw upload bytes | Unbounded; SHA-256 + name + type + size identifies the file. |
| 16 KiB payload cap | Truncates ordinary API bodies. Replaced by 1 MiB. |

## Consequences

- One open row answers the forensic questions without a second query.
- Disk grows (full headers, query, request and response). 1 MiB × two sides is
  the per-row bound; monthly partitions remain; retention automation is still
  not claimed.
- The sanitiser is load-bearing. Tests cover nested keys, arrays, multipart,
  headers, oversized JSON and binary-as-omitted.
- Observed rows are not individually tamper-evident; chained rows remain the
  evidence pack.

## What is still not in this ADR

- Automatic partition rotation and 90-day / one-year retention.
- Per-row `vulnerability.*` / `finding.*` fan-out (ADR-0028 decision 4).
- Dropping `audit_log` and `audit_trace`.
- Indexing inside payload JSON.

Accepted 2026-11-08 by the product owner. Implementation writes `audit_event` on
every API call, dual-writes the legacy tables during cut-over, copies existing
history on boot, and shows the envelope in the Xeander dossiers.
