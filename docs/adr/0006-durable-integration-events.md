# 0006 — Durable integration events and resource mutations

- **Status:** Accepted (implemented)
- **Date:** 2026-10-24
- **Scope:** `src/core/events/`, `src/modules/{nvd,cvefeed,redhat,assets,tech-detection,delivery}/`

## Context

External subscribers must not lose an event when the process stops after a domain write but before a webhook is queued. The integration catalog also needed real vulnerability, asset, and finding mutations rather than advertising names that no producer emits.

## Decision

Domain writes publish through `DomainEvents.emitDurable` inside the transaction that commits the write. `DeliveryModule`, imported last, bridges those events to the transactional outbox with the same `EntityManager`; live listeners remain separate and cannot silently replace durable delivery.

Vulnerability ingestion emits `vulnerability.created` and `vulnerability.updated` for changed records. Asset lifecycle emits create, update, and delete events, with suspension represented as an update. Matching emits finding creation and stale-open deletion atomically, while manual triage emits finding updates. Payloads are explicit DTOs containing stable identifiers and bounded fields, never TypeORM entities or relations.

The catalog exposes resource events as `resource` plus `operation` (`create`, `update`, or `delete`). Reads do not emit webhooks, and unsupported lifecycles such as vulnerability deletion are absent rather than advertised speculatively.

## Consequences

- NVD page writes and their events share a DB-only transaction; network fetches remain outside transactions.
- CveFeed and Red Hat use their existing ingest transaction for both corpus and per-record vulnerability events.
- A failed or incomplete match still cannot prune findings or emit deletion events.
- Per-record ingestion can create many outbox messages. The unfiltered subscription receives them by design, so high-volume receivers must configure an explicit event filter.
- Receiver API reads do not generate events, avoiding notification loops when a consumer fetches more data after receiving an event.
