import { BadRequestException } from '@nestjs/common';
import { CORPUS_CHANGED } from '../../core/events/domain-events';
import {
  ASSET_CREATED,
  ASSET_DELETED,
  ASSET_UPDATED,
  FINDING_CREATED,
  FINDING_DELETED,
  FINDING_UPDATED,
  VULNERABILITY_CREATED,
  VULNERABILITY_UPDATED,
} from '../../core/events/resource-events';
import { INTEGRATION_TEST } from './delivery-destination';
import { SYNC_STARTED, SYNC_SUCCEEDED, SYNC_FAILED, AUTH_LOGIN, USER_CREATED } from '../../core/events/operational-events';
import type { DeliveryOutboxEntity } from './delivery-outbox.entity';

export const WEBHOOK_SCHEMA_VERSION = 1;

export type WebhookEventCategory = 'vulnerability' | 'asset' | 'finding' | 'corpus' | 'integration' | 'sync' | 'auth' | 'user' | 'scan' | 'vault';
export type WebhookEventResource = Exclude<WebhookEventCategory, 'corpus' | 'integration'>;
export type WebhookCrudOperation = 'create' | 'update' | 'delete' | 'start' | 'succeed' | 'fail' | 'login';

/**
 * Public contract for one event's `data` object.
 *
 * Only events that are actually emitted belong here. `subscribable` is false for
 * targeted messages such as the integration test, which bypasses event filters.
 */
export interface WebhookEventDefinition {
  name: string;
  category: WebhookEventCategory;
  resource?: WebhookEventResource;
  operation?: WebhookCrudOperation;
  schemaVersion: number;
  subscribable: boolean;
  description: string;
  dataSchema: Record<string, unknown>;
  example: Record<string, unknown>;
}

const JSON_SCHEMA_DRAFT = 'https://json-schema.org/draft/2020-12/schema';
const ID_SCHEMA = { type: 'integer', minimum: 1 };
const CHANGED_FIELDS_SCHEMA = {
  type: 'array',
  items: { type: 'string' },
  uniqueItems: true,
};

function objectSchema(
  required: string[],
  properties: Record<string, unknown>,
): Record<string, unknown> {
  return {
    $schema: JSON_SCHEMA_DRAFT,
    type: 'object',
    additionalProperties: false,
    required,
    properties,
  };
}

const vulnerabilityRequired = ['vulnerabilityId', 'cveId', 'severity', 'source'];
const vulnerabilityProperties = {
  vulnerabilityId: { ...ID_SCHEMA, description: 'Internal vulnerability record ID.' },
  cveId: { type: 'string', pattern: '^CVE-', description: 'Public CVE identifier.' },
  severity: { type: ['string', 'null'] },
  description: { type: ['string', 'null'], description: 'Advisory description as stored; null when unavailable. Absent on older queued events.' },
  source: { type: 'string', enum: ['nvd', 'cvefeed', 'redhat', 'manual'] },
  cvssScore: { type: ['number', 'null'], description: 'CVSS score as stored; null when unavailable. Absent on older queued events.' },
  published: { type: ['string', 'null'], format: 'date-time', description: 'Advisory publication time as an ISO 8601 UTC string; null when unavailable. Absent on older queued events.' },
  cpes: {
    type: 'array',
    items: { type: 'string' },
    maxItems: 50,
    description: 'Bounded affected-product summary as CPE 2.3 strings with version ranges annotated in parentheses. Present only when the source provides CPE data; capped at 50 entries.',
  },
  cpeCount: { type: 'integer', minimum: 0, description: 'Total affected-product entries before the cap. Present only when `cpes` is present.' },
};
const vulnerabilitySchema = objectSchema(vulnerabilityRequired, vulnerabilityProperties);
const vulnerabilityExample = {
  vulnerabilityId: 42,
  cveId: 'CVE-2026-1234',
  severity: 'HIGH',
  description: 'A crafted request may allow unauthorized access to application data.',
  source: 'nvd',
  cvssScore: 9.8,
  published: '2026-10-24T09:30:00.000Z',
  cpes: [
    'cpe:2.3:a:vendor:application:2.4.1',
    'cpe:2.3:a:vendor:application:* (>= 1.0, < 2.4.2)',
  ],
  cpeCount: 2,
};

const assetRequired = ['assetId', 'name', 'status', 'criticality'];
const assetProperties = {
  assetId: ID_SCHEMA,
  name: { type: 'string' },
  status: { type: 'string', enum: ['active', 'suspended'] },
  criticality: { type: 'string' },
};
const assetSchema = objectSchema(assetRequired, assetProperties);
const assetUpdatedSchema = objectSchema(
  [...assetRequired, 'changedFields'],
  { ...assetProperties, changedFields: CHANGED_FIELDS_SCHEMA },
);
const assetExample = {
  assetId: 17,
  name: 'portal.example',
  status: 'active',
  criticality: 'high',
};

const findingRequired = ['findingId', 'assetId', 'vulnerabilityId', 'status'];
const findingProperties = {
  findingId: ID_SCHEMA,
  assetId: ID_SCHEMA,
  vulnerabilityId: { ...ID_SCHEMA, description: 'Internal ID of the related vulnerability.' },
  status: { type: 'string', enum: ['open', 'triaged', 'mitigated', 'closed'] },
  assetName: { type: ['string', 'null'], description: 'Asset display name when known. Absent on older queued events.' },
  assetUrl: { type: ['string', 'null'], description: 'Asset URL when known. Absent on older queued events.' },
  cveId: { type: ['string', 'null'], description: 'Public CVE identifier when known. Absent on older queued events.' },
  severity: { type: ['string', 'null'], description: 'Advisory severity when known. Absent on older queued events.' },
  cvssScore: { type: ['number', 'null'], description: 'CVSS score when known. Absent on older queued events.' },
  technology: { type: ['string', 'null'], description: 'Detected technology name that produced the match. Absent on older queued events.' },
  technologyVendor: { type: ['string', 'null'], description: 'Technology vendor when known. Absent on older queued events.' },
  technologyProduct: { type: ['string', 'null'], description: 'Technology product when known. Absent on older queued events.' },
  technologyVersion: { type: ['string', 'null'], description: 'Detected technology version when known. Absent on older queued events.' },
  confidence: { type: ['string', 'null'], description: 'Detection confidence (certain/tentative). Absent on older queued events.' },
  certainty: { type: ['string', 'null'], description: 'Version-match certainty (confirmed/possible). Absent on older queued events.' },
};
const findingSchema = objectSchema(findingRequired, findingProperties);
const findingUpdatedSchema = objectSchema(
  [...findingRequired, 'changedFields'],
  { ...findingProperties, changedFields: CHANGED_FIELDS_SCHEMA },
);
const findingExample = {
  findingId: 91,
  assetId: 17,
  vulnerabilityId: 42,
  status: 'open',
  assetName: 'portal.example',
  assetUrl: 'https://portal.example',
  cveId: 'CVE-2026-123551',
  severity: 'CRITICAL',
  cvssScore: 9.8,
  technology: 'Nginx',
  technologyVendor: 'f5',
  technologyProduct: 'nginx',
  technologyVersion: '1.26.2',
  confidence: 'certain',
  certainty: 'confirmed',
};

const userProperties = {
  userId: ID_SCHEMA,
  username: { type: 'string' },
  role: { type: 'string' },
  isActive: { type: 'boolean' },
};
const userSchema = objectSchema(Object.keys(userProperties), userProperties);
const userExample = { userId: 8, username: 'analyst', role: 'viewer', isActive: true };
const UUID_SCHEMA = { type: 'string', format: 'uuid' };
const syncProperties = {
  runId: ID_SCHEMA,
  source: { type: 'string', enum: ['nvd', 'cvefeed', 'redhat'] },
  kind: { type: 'string', enum: ['incremental', 'daily', 'backfill'] },
  startedAt: { type: 'string', format: 'date-time' },
  finishedAt: { type: ['string', 'null'], format: 'date-time' },
  processed: { type: 'integer', minimum: 0 },
  added: { type: ['integer', 'null'], minimum: 0 },
  updated: { type: ['integer', 'null'], minimum: 0 },
};

export const WEBHOOK_EVENTS: readonly WebhookEventDefinition[] = [
  {
    name: VULNERABILITY_CREATED,
    category: 'vulnerability',
    resource: 'vulnerability',
    operation: 'create',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'An ingestion source inserted a vulnerability advisory.',
    dataSchema: vulnerabilitySchema,
    example: vulnerabilityExample,
  },
  {
    name: VULNERABILITY_UPDATED,
    category: 'vulnerability',
    resource: 'vulnerability',
    operation: 'update',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'An ingestion source changed a vulnerability advisory.',
    dataSchema: vulnerabilitySchema,
    example: vulnerabilityExample,
  },
  {
    name: ASSET_CREATED,
    category: 'asset',
    resource: 'asset',
    operation: 'create',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'An asset was added to the inventory.',
    dataSchema: assetSchema,
    example: assetExample,
  },
  {
    name: ASSET_UPDATED,
    category: 'asset',
    resource: 'asset',
    operation: 'update',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'Asset inventory fields or lifecycle status changed.',
    dataSchema: assetUpdatedSchema,
    example: { ...assetExample, status: 'suspended', changedFields: ['status'] },
  },
  {
    name: ASSET_DELETED,
    category: 'asset',
    resource: 'asset',
    operation: 'delete',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'An asset was permanently removed; suspension is an update instead.',
    dataSchema: assetSchema,
    example: assetExample,
  },
  {
    name: FINDING_CREATED,
    category: 'finding',
    resource: 'finding',
    operation: 'create',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'A successful match linked a vulnerability to an asset.',
    dataSchema: findingSchema,
    example: findingExample,
  },
  {
    name: FINDING_UPDATED,
    category: 'finding',
    resource: 'finding',
    operation: 'update',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'A finding triage status or notes changed.',
    dataSchema: findingUpdatedSchema,
    example: { ...findingExample, status: 'triaged', changedFields: ['status'] },
  },
  {
    name: FINDING_DELETED,
    category: 'finding',
    resource: 'finding',
    operation: 'delete',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'A successful match removed a stale open finding.',
    dataSchema: findingSchema,
    example: findingExample,
  },
  ...([
    [SYNC_STARTED, 'start', 'running', 'A synchronization run claimed its source.'],
    [SYNC_SUCCEEDED, 'succeed', 'succeeded', 'A synchronization run completed successfully.'],
    [SYNC_FAILED, 'fail', 'failed', 'A synchronization run failed or was reaped as abandoned.'],
  ] as const).map(([name, operation, status, description]): WebhookEventDefinition => ({
    name, category: 'sync', resource: 'sync', operation,
    schemaVersion: WEBHOOK_SCHEMA_VERSION, subscribable: true, description,
    dataSchema: objectSchema([...Object.keys(syncProperties), 'status'], {
      ...syncProperties, status: { const: status },
    }),
    example: {
      runId: 12, source: 'nvd', kind: 'incremental', status,
      startedAt: '2026-10-24T10:00:00.000Z',
      finishedAt: status === 'running' ? null : '2026-10-24T10:01:00.000Z',
      processed: 0, added: null, updated: null,
    },
  })),
  {
    name: AUTH_LOGIN, category: 'auth', resource: 'auth', operation: 'login',
    schemaVersion: WEBHOOK_SCHEMA_VERSION, subscribable: true,
    description: 'A user successfully authenticated; no token or session is included.',
    dataSchema: userSchema, example: userExample,
  },
  {
    name: USER_CREATED, category: 'user', resource: 'user', operation: 'create',
    schemaVersion: WEBHOOK_SCHEMA_VERSION, subscribable: true,
    description: 'An operator created a user account. Bootstrap administrator seeding is excluded.',
    dataSchema: userSchema, example: userExample,
  },
  {
    name: CORPUS_CHANGED,
    category: 'corpus',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: true,
    description: 'A source wrote vulnerability records to the corpus.',
    dataSchema: objectSchema(['processed', 'source'], {
      processed: {
        type: 'integer',
        minimum: 1,
        description: 'Number of vulnerability records written by this announcement.',
      },
      source: {
        type: 'string',
        enum: ['nvd', 'cvefeed', 'redhat', 'manual'],
      },
    }),
    example: {
      processed: 42,
      source: 'nvd',
    },
  },
  {
    name: INTEGRATION_TEST,
    category: 'integration',
    schemaVersion: WEBHOOK_SCHEMA_VERSION,
    subscribable: false,
    description: 'A targeted test requested from the integration management screen.',
    dataSchema: objectSchema(['test', 'requestedAt'], {
      test: { const: true },
      requestedAt: { type: 'string', format: 'date-time' },
    }),
    example: {
      test: true,
      requestedAt: '2026-10-24T10:15:30.000Z',
    },
  },
];

export function listWebhookEvents(): readonly WebhookEventDefinition[] {
  return WEBHOOK_EVENTS;
}

export function getWebhookEvent(name: string): WebhookEventDefinition | undefined {
  return WEBHOOK_EVENTS.find((event) => event.name === name);
}

export function isSubscribableWebhookEvent(name: string): boolean {
  return getWebhookEvent(name)?.subscribable === true;
}

export function webhookEventSchemaVersion(name: string): number {
  return getWebhookEvent(name)?.schemaVersion ?? WEBHOOK_SCHEMA_VERSION;
}

/** Validate and de-duplicate a subscription filter against the public event catalog. */
export function normalizeSubscriptionEvents(input: unknown): string[] {
  if (input === undefined) {
    return [];
  }
  if (!Array.isArray(input) || input.length > 20) {
    throw new BadRequestException('events must be an array with at most 20 entries');
  }
  return [...new Set(input.map((event) => {
    if (typeof event !== 'string' || event.trim().length === 0 || event.trim().length > 100) {
      throw new BadRequestException('each event must be a non-empty string of at most 100 characters');
    }
    const name = event.trim();
    if (!isSubscribableWebhookEvent(name)) {
      throw new BadRequestException(`unsupported event: ${name}`);
    }
    return name;
  }))];
}

export interface WebhookEnvelope {
  schemaVersion: number;
  eventId: string;
  deliveryId: string;
  event: string;
  occurredAt: string;
  sentAt: string;
  attempt: number;
  data: Record<string, unknown>;
}

/**
 * Build the stable public envelope without changing the event-specific `data` object.
 * Legacy outbox rows predate eventId and occurredAt, so their delivery identity and
 * creation time provide deterministic fallbacks while they drain.
 */
export function createWebhookEnvelope(
  row: DeliveryOutboxEntity,
  sentAt = new Date(),
): WebhookEnvelope {
  return {
    schemaVersion: row.schemaVersion ?? webhookEventSchemaVersion(row.event),
    eventId: row.eventId ?? row.deliveryId,
    deliveryId: row.deliveryId,
    event: row.event,
    occurredAt: (row.occurredAt ?? row.createdAt).toISOString(),
    sentAt: sentAt.toISOString(),
    attempt: row.attempts,
    data: row.payload,
  };
}
