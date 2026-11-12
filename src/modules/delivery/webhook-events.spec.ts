import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CORPUS_CHANGED } from '../../core/events/domain-events';
import { RESOURCE_CRUD_EVENTS } from '../../core/events/resource-events';
import { OPERATIONAL_EVENTS } from '../../core/events/operational-events';
import { INTEGRATION_TEST } from './delivery-destination';
import { DeliveryChannel, DeliveryStatus, type DeliveryOutboxEntity } from './delivery-outbox.entity';
import {
  WEBHOOK_EVENTS,
  createWebhookEnvelope,
  isSubscribableWebhookEvent,
  normalizeSubscriptionEvents,
} from './webhook-events';

describe('webhook event catalog', () => {
  it('publishes contracts only for events the service currently emits', () => {
    assert.deepEqual(
      WEBHOOK_EVENTS.map((event) => event.name),
      [...RESOURCE_CRUD_EVENTS, ...OPERATIONAL_EVENTS, CORPUS_CHANGED, INTEGRATION_TEST],
    );
    assert.equal(new Set(WEBHOOK_EVENTS.map((event) => event.name)).size, WEBHOOK_EVENTS.length);
    for (const event of WEBHOOK_EVENTS) {
      assert.ok(event.schemaVersion >= 1);
      assert.equal(event.dataSchema.type, 'object');
      assert.ok(Object.keys(event.example).length > 0);
    }
  });

  it('describes resource events as an EVENT plus a mutation OPERATION', () => {
    const resources = WEBHOOK_EVENTS.filter((event) =>
      RESOURCE_CRUD_EVENTS.some((name) => name === event.name));
    assert.equal(resources.length, RESOURCE_CRUD_EVENTS.length);
    for (const event of resources) {
      assert.ok(event.resource);
      assert.ok(['create', 'update', 'delete'].includes(event.operation ?? ''));
    }
  });

  it('allows real subscription events but not targeted tests or unknown names', () => {
    assert.equal(isSubscribableWebhookEvent(CORPUS_CHANGED), true);
    assert.equal(isSubscribableWebhookEvent(INTEGRATION_TEST), false);
    assert.equal(isSubscribableWebhookEvent('finding.created'), true);
    assert.equal(isSubscribableWebhookEvent('asset.deleted'), true);
    assert.equal(isSubscribableWebhookEvent('vulnerability.deleted'), false);
  });

  it('documents advisory descriptions without invalidating legacy queued payloads', () => {
    for (const name of ['vulnerability.created', 'vulnerability.updated']) {
      const definition = WEBHOOK_EVENTS.find((event) => event.name === name);
      assert.ok(definition);
      const properties = definition.dataSchema.properties as Record<string, { type: unknown }>;
      assert.deepEqual(properties.description.type, ['string', 'null']);
      assert.equal(typeof definition.example.description, 'string');
      assert.equal((definition.dataSchema.required as string[]).includes('description'), false);
    }
  });

  it('publishes real operational actions with explicit safe contracts', () => {
    const expected = {
      'sync.started': ['sync', 'start'],
      'sync.succeeded': ['sync', 'succeed'],
      'sync.failed': ['sync', 'fail'],
      'auth.login': ['auth', 'login'],
      'user.created': ['user', 'create'],
    };
    for (const [name, pair] of Object.entries(expected)) {
      const definition = WEBHOOK_EVENTS.find((event) => event.name === name);
      assert.ok(definition);
      assert.deepEqual([definition.resource, definition.operation], pair);
      assert.equal(definition.subscribable, true);
      assert.deepEqual(Object.keys(definition.example).sort(), [...definition.dataSchema.required as string[]].sort());
      const properties = definition.dataSchema.properties as Record<string, unknown>;
      for (const field of ['password', 'passwordHash', 'accessToken', 'ciphertext', 'metadata', 'value', 'error', 'meta']) {
        assert.equal(field in properties, false, `${name} must not advertise ${field}`);
      }
    }
  });

  it('normalizes filters and rejects misspelled event names', () => {
    assert.deepEqual(normalizeSubscriptionEvents([...RESOURCE_CRUD_EVENTS, ...OPERATIONAL_EVENTS, CORPUS_CHANGED]),
      [...RESOURCE_CRUD_EVENTS, ...OPERATIONAL_EVENTS, CORPUS_CHANGED]);
    assert.deepEqual(
      normalizeSubscriptionEvents([` ${CORPUS_CHANGED} `, CORPUS_CHANGED]),
      [CORPUS_CHANGED],
    );
    assert.deepEqual(normalizeSubscriptionEvents(undefined), []);
    assert.throws(() => normalizeSubscriptionEvents(['corpus.change']), /unsupported event/);
    assert.throws(() => normalizeSubscriptionEvents([INTEGRATION_TEST]), /unsupported event/);
  });
});

describe('webhook envelope', () => {
  const row = (overrides: Partial<DeliveryOutboxEntity> = {}): DeliveryOutboxEntity => ({
    id: 1,
    deliveryId: 'ac4c313e-6046-4533-a51f-8743a13d5143',
    eventId: '7f61d7ec-7748-45a3-b9c0-e8dd2bb0f734',
    subscriptionId: 9,
    channel: DeliveryChannel.HttpWebhook,
    event: CORPUS_CHANGED,
    schemaVersion: 1,
    payload: { processed: 42, source: 'nvd' },
    occurredAt: new Date('2026-10-24T10:15:30.000Z'),
    status: DeliveryStatus.DELIVERING,
    attempts: 1,
    maxAttempts: 8,
    nextAttemptAt: new Date('2026-10-24T10:15:30.000Z'),
    claimedAt: new Date('2026-10-24T10:15:31.000Z'),
    heartbeatAt: new Date('2026-10-24T10:15:31.000Z'),
    lastError: null,
    responseStatus: null,
    deliveredAt: null,
    createdAt: new Date('2026-10-24T10:15:29.000Z'),
    ...overrides,
  });

  it('keeps event identity and payload stable across delivery attempts', () => {
    const target = row();
    const first = createWebhookEnvelope(target, new Date('2026-10-24T10:15:31.000Z'));
    target.attempts = 2;
    const retry = createWebhookEnvelope(target, new Date('2026-10-24T10:20:31.000Z'));

    assert.equal(first.schemaVersion, 1);
    assert.equal(first.eventId, target.eventId);
    assert.equal(first.deliveryId, target.deliveryId);
    assert.equal(first.occurredAt, '2026-10-24T10:15:30.000Z');
    assert.deepEqual(first.data, { processed: 42, source: 'nvd' });
    assert.equal(retry.eventId, first.eventId);
    assert.equal(retry.occurredAt, first.occurredAt);
    assert.equal(retry.attempt, 2);
    assert.notEqual(retry.sentAt, first.sentAt);
  });

  it('includes the advisory description in the delivered envelope and subsequent retries', () => {
    const payload = {
      vulnerabilityId: 42, cveId: 'CVE-2026-1234', severity: 'HIGH', source: 'nvd',
      description: 'A crafted request can expose application data.',
    };
    const target = row({ event: 'vulnerability.created', payload });
    assert.deepEqual(createWebhookEnvelope(target).data, payload);
    target.attempts += 1;
    assert.deepEqual(createWebhookEnvelope(target).data, payload);
  });

  it('drains legacy rows with deterministic identity and timestamp fallbacks', () => {
    const legacy = row({ eventId: null, occurredAt: null, schemaVersion: undefined });
    const envelope = createWebhookEnvelope(legacy);

    assert.equal(envelope.eventId, legacy.deliveryId);
    assert.equal(envelope.occurredAt, legacy.createdAt.toISOString());
    assert.equal(envelope.schemaVersion, 1);
  });
});
