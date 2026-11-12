# Webhook event contracts

CVEM webhooks are signed, one-way event notifications. A receiver acknowledges receipt over HTTP; it does not return a business object to CVEM. The event catalog and every payload schema are owned by `src/modules/delivery/webhook-events.ts`.

The catalog contains only events that the service currently emits. Names for future resources must not be advertised before a producer and a durable outbox write exist.

## Envelope

Every HTTP webhook, email, and Telegram notification uses the same JSON envelope. `data` is the event-specific object; the other fields describe the occurrence and its delivery.

```json
{
  "schemaVersion": 1,
  "eventId": "7f61d7ec-7748-45a3-b9c0-e8dd2bb0f734",
  "deliveryId": "ac4c313e-6046-4533-a51f-8743a13d5143",
  "event": "corpus.changed",
  "occurredAt": "2026-10-24T10:15:30.000Z",
  "sentAt": "2026-10-24T10:15:31.000Z",
  "attempt": 1,
  "data": {
    "processed": 42,
    "source": "nvd"
  }
}
```

| Field | Meaning |
| --- | --- |
| `schemaVersion` | Contract version assigned when the message is queued. It does not change on retry. |
| `eventId` | UUID for one domain occurrence. All subscriptions targeted by that occurrence share it. |
| `deliveryId` | UUID for one event at one subscription. Use this for receiver-side de-duplication. |
| `event` | Stable `<resource>.<action>` event name used by subscription filters. |
| `occurredAt` | UTC time at which CVEM recorded the occurrence in the outbox. Stable across retries. |
| `sentAt` | UTC time of the current delivery attempt. It can change on retry. |
| `attempt` | One-based delivery attempt number. |
| `data` | Object defined by the event's schema below. |

Delivery is at least once. A receiver can see the same `deliveryId` more than once and must store its processed IDs before acknowledging. Receivers must not assume ordering between different events; use `occurredAt` and resource timestamps when reconciling state.

## Event catalog

Integration builders can read the machine-readable catalog:

```http
GET /api/delivery/events
```

Each entry contains `name`, `category`, `schemaVersion`, `subscribable`, `description`, `dataSchema`, and `example`. `dataSchema` is JSON Schema 2020-12 for the object inside `data`. Resource events also contain `resource` and `operation` so clients can present an EVENT + OPERATION matrix without parsing event names. Lifecycle operations include `create`, `update`, `delete`, `start`, `succeed`, `fail`, and `login`; only implemented combinations appear.

Subscription creation and update accept only known names whose `subscribable` value is `true`. An empty `events` array disables filtering for normally emitted events, including per-record ingestion events; use an explicit filter if a receiver cannot accept that volume. A targeted test does not require an event-filter entry.

Webhooks describe mutations, not reads. An operation that has no real domain lifecycle is not advertised: in particular, CVE ingestion has no `vulnerability.deleted` event, and suspending an asset emits `asset.updated`, never `asset.deleted`.

### `vulnerability.created` and `vulnerability.updated`

NVD, CveFeed, and Red Hat emit one event for each advisory they insert or change. Unchanged feed records do not emit an event.

| `data` field | Type | Meaning |
| --- | --- | --- |
| `vulnerabilityId` | integer | Internal vulnerability record ID. |
| `cveId` | string | Public identifier such as `CVE-2026-1234`. |
| `severity` | string or null | Severity currently stored on the advisory. |
| `description` | string or null | Advisory description as stored, without truncation in the event payload. Null when unavailable; optional for compatibility with older queued events. Included in both creation and update notifications. |
| `source` | `nvd`, `cvefeed`, `redhat`, or `manual` | Source responsible for this mutation. |
| `cvssScore` | number or null | CVSS score as stored on the advisory. Null when unavailable; optional for compatibility with older queued events. |
| `published` | string or null | Advisory publication time as an ISO 8601 UTC string. Null when unavailable; optional for compatibility with older queued events. |
| `cpes` | string array | Bounded affected-product summary as CPE 2.3 strings; version ranges are annotated in parentheses for versionless entries. Capped at 50 entries and present only when the source provides CPE data (currently NVD; cvefeed and redhat feeds carry none). Optional for compatibility with older queued events. |
| `cpeCount` | integer | Total number of affected-product entries before the cap. Present only together with `cpes`. |

### `asset.created`, `asset.updated`, and `asset.deleted`

Asset creation and hard deletion use the common fields below. `asset.updated` additionally requires `changedFields`, an array of changed inventory or lifecycle field names.

| `data` field | Type | Meaning |
| --- | --- | --- |
| `assetId` | integer | Asset ID. |
| `name` | string | Operator-facing asset name. |
| `status` | `active` or `suspended` | Lifecycle state after the mutation; for deletion, the state before removal. |
| `criticality` | string | Asset criticality. |
| `changedFields` | string array | Present on `asset.updated` only. No-op updates do not emit an event. |

### `finding.created`, `finding.updated`, and `finding.deleted`

A finding ties one vulnerability to one asset. Successful matching emits created findings and deleted stale open findings. Manual triage emits `finding.updated`; failed or incomplete matching emits nothing and leaves existing findings alone.

| `data` field | Type | Meaning |
| --- | --- | --- |
| `findingId` | integer | Finding ID. |
| `assetId` | integer | Related asset ID. |
| `vulnerabilityId` | integer | Internal ID of the related vulnerability. |
| `status` | `open`, `triaged`, `mitigated`, or `closed` | Finding status at the time of the event. |
| `changedFields` | string array | Present on `finding.updated` only; contains `status` and/or `notes`. |

### `corpus.changed`

A vulnerability source wrote records to the corpus. This is a summary event: it deliberately does not embed a potentially large list of CVEs.

| `data` field | Type | Meaning |
| --- | --- | --- |
| `processed` | integer, minimum 1 | Number of records reported by this announcement. |
| `source` | `nvd`, `cvefeed`, `redhat`, or `manual` | Source associated with the corpus write. |

Example subscription:

```json
{
  "name": "Security automation",
  "url": "https://receiver.example/cvem",
  "events": ["corpus.changed"]
}
```

### Synchronization, authentication and creation events

| Event | Resource / operation | `data` fields |
| --- | --- | --- |
| `sync.started` | `sync` / `start` | `runId`, `source`, `kind`, `status`, `startedAt`, `finishedAt`, `processed`, `added`, `updated` |
| `sync.succeeded` | `sync` / `succeed` | Same fields; status is `succeeded`. |
| `sync.failed` | `sync` / `fail` | Same fields; status is `failed`. Includes stale runs reaped as abandoned. |
| `auth.login` | `auth` / `login` | `userId`, `username`, `role`, `isActive` |
| `user.created` | `user` / `create` | `userId`, `username`, `role`, `isActive` |

Run sources are `nvd`, `cvefeed`, or `redhat`; kinds are `incremental`, `daily`, or `backfill`. Start status is `running` and `finishedAt` is null until completion. Counts `added` and `updated` may be null. Heartbeats, duplicate claims, and late completion attempts do not produce notifications. Raw errors and run metadata are excluded.

Login notifications describe successful authentication only. They are durably queued before the token is returned; notification persistence failure prevents returning it. Failed logins and bootstrap administrator seeding do not emit these events. Creating a user account through user management emits `user.created` in the account transaction.

All lifecycle writes and their notifications share a transaction. Actual HTTP/SMTP delivery happens asynchronously through the existing outbox and retry policy. Existing subscriptions with an empty filter receive these events too; use explicit filters to opt out.

### `integration.test`

A targeted test queued by the webhook, email, or Telegram test action. It bypasses the subscription's event filter and has `subscribable: false` in the catalog.

| `data` field | Type | Meaning |
| --- | --- | --- |
| `test` | boolean, always `true` | Identifies the test payload. |
| `requestedAt` | ISO 8601 date-time | Time the operator requested the test. |

## Delivery channels

The same outbox serves three channels: HTTP webhooks, email subscriptions, and Telegram subscriptions. Each channel has its own subscription table and transport, but shares the queue, retry policy, and delivery log.

### HTTP webhooks

Registered by URL (`POST /api/delivery/subscriptions`); the signing secret is returned exactly once.

### Email

`POST /api/delivery/email-subscriptions` registers a named group of up to 20 recipient addresses. Messages go out through the operator-configured SMTP relay (`SMTP_HOST`, `SMTP_FROM`). An empty host or from-address disables the channel and reports a permanent configuration error.

### Telegram

`POST /api/delivery/telegram-subscriptions` registers a named group of up to 20 Telegram chat IDs. Numeric strings only; a negative ID addresses groups and channels (`-100…`). Messages are sent with the Bot API `sendMessage` endpoint using the token from `TELEGRAM_BOT_TOKEN`:

- An empty token disables the channel and reports a permanent configuration error.
- `400` and `403` Bot API responses (missing chat, bot kicked or blocked) are permanent rejections.
- `429` honours Bot API `parameters.retry_after` as the retry hint, clamped by the outbox ceiling.
- The formatted message is kept under the 4096-character `sendMessage` limit; the payload is truncated when needed.
- Multiple chat IDs in one subscription are sent one message each; delivery succeeds when at least one chat accepts it.
- `vulnerability.created` and `vulnerability.updated` events are rendered as a formatted MarkdownV2 document instead of the plain-text envelope: a `NEW`/`UPDATED` advisory title, the CVE identifier in bold, a severity/CVSS/source line, a `Description` section, a `CPE` section with one code line per affected product, and a footer with the delivery ID and attempt. The description is truncated to fit inside the 4096-character limit. All other events keep the generic plain-text envelope as shown above.

## Receiver contract

CVEM sends these headers with every HTTP webhook:

- `x-cvem-signature`: `t=<unix seconds>,v1=<lowercase hex HMAC-SHA256>`.
- `x-cvem-delivery-id`: the same de-duplication ID found in the JSON body.
- `x-cvem-event`: the event name.
- `x-cvem-attempt`: the one-based attempt number.

Verify the signature over `<timestamp>.<raw body>` with the subscription secret. Do not parse and re-serialize JSON before verification, and reject timestamps outside the receiver's replay tolerance.

Return a response only after durably recording or safely handing off the message:

- Any `2xx` acknowledges delivery. `200`, `202`, and `204` are all suitable.
- `408`, `425`, `429`, `5xx`, timeouts, and transport failures are retryable.
- Other `4xx` responses are permanent rejections and move the message to the dead state.
- `Retry-After` may contain a non-negative number of seconds for a retryable response.

The response body is not a channel for returning processed objects. CVEM only records a bounded error excerpt for failed attempts. If a consumer needs more resource data, it must use the appropriate CVEM REST API after receiving the event.

## Payload and versioning rules

- Use an explicit DTO for each event. Never serialize a TypeORM entity or its relations directly.
- Add new optional fields compatibly within the current schema version.
- Rename, remove, or change the meaning of a field only in a new schema version.
- Keep timestamps in ISO 8601 UTC and enum values documented in the catalog.
- Send summaries and stable identifiers for large collections instead of unbounded arrays.
- Never include signing secrets, passwords, session tokens, vault material, or private database internals.
