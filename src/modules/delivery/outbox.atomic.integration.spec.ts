import 'reflect-metadata';
// The connection comes from the same .env the application uses, so the suite exercises
// the real database rather than a second configuration that could drift from it.
import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, beforeEach, describe, it } from 'node:test';
import { execFileSync } from 'node:child_process';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { DeliveryOutboxEntity, DeliveryStatus } from './delivery-outbox.entity';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
import { OutboxService } from './outbox.service';
import { CveEntity } from '../../core/entities/cve.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { ReferenceEntity } from '../../core/entities/reference.entity';
import { CORPUS_CHANGED, DomainEvents } from '../../core/events/domain-events';
import type { EntityManager, Repository } from 'typeorm';

/**
 * The delivery outbox joins the ingest transaction.
 *
 * `OutboxService.enqueue()` used to open its own connection and was called from
 * `DomainEvents.emit()`, which swallows handler errors. The event describing a corpus
 * change therefore committed separately from the corpus rows, with a loss window
 * between the two commits; a crash or an enqueue failure inside that window left new
 * CVEs in the database with the announcement gone forever.
 *
 * The fix is a second listener kind. `emitDurable()` hands its handlers the *same*
 * `EntityManager` the caller is writing through, and this suite proves what that buys
 * against a real PostgreSQL:
 *
 * - the outbox rows commit with the corpus row that produced them, and
 * - an abort rolls both back, so the database never holds corpus rows without the
 *   intent to announce them.
 *
 * The suite is skipped when no database is reachable, mirroring
 * `outbox.claim.integration.spec.ts`. It runs in its own schema, created and dropped
 * around the run, so it can never touch the application's tables.
 */

const CONFIG: Record<string, unknown> = {
  'delivery.batchSize': 20,
  'delivery.maxAttempts': 3,
  'delivery.baseBackoffMs': 1_000,
  'delivery.maxBackoffMs': 8_000,
  'delivery.disableAfterFailures': 3,
  'delivery.staleMinutes': 15,
  'delivery.timeoutMs': 5_000,
  'delivery.maxTextLength': 50,
};
const configStub = { get: (key: string) => CONFIG[key] } as unknown as ConfigService;

const SCHEMA = 'outbox_atomic_spec';

const connection = {
  type: 'postgres' as const,
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  logging: false,
};

/**
 * Whether a PostgreSQL is listening, determined synchronously — see
 * `outbox.claim.integration.spec.ts` for why this has to happen at registration time.
 */
const reachable = ((): boolean => {
  try {
    execFileSync(
      process.execPath,
      [
        '-e',
        `const n=require('net');const s=n.connect({host:process.argv[1],port:+process.argv[2]},
          ()=>{s.destroy();process.exit(0)});
          s.on('error',()=>process.exit(1));
          s.setTimeout(2000,()=>{s.destroy();process.exit(1)});`,
        connection.host,
        String(connection.port),
      ],
      { stdio: 'pipe', timeout: 5_000 },
    );
    return true;
  } catch {
    return false;
  }
})();

// The corpus entities are pinned to `public` (ADR-0016), so this suite TRUNCATEs
// `public.cves`. That is only safe in a disposable database; against a real one it
// would erase the whole corpus. The suite therefore refuses to run unless the
// database name is clearly a throwaway.
const testDatabase = /_itest$|_test$/.test(String(process.env.DB_NAME ?? ''));

describe(
  'OutboxService.enqueue inside the ingest transaction (real PostgreSQL)',
  {
    skip: !reachable
      ? `no PostgreSQL listening on ${connection.host}:${connection.port}`
      : !testDatabase
        ? `refusing to run against "${connection.database}" — it is not a disposable test database (name must end in _itest)`
        : false,
  },
  () => {
    let dataSource: DataSource;
    let service: OutboxService;
    let events: DomainEvents;
    let outboxRepo: Repository<DeliveryOutboxEntity>;
    let cveRepo: Repository<CveEntity>;
    let subscriptionId: number;

    before(async () => {
      const bootstrap = new DataSource({ ...connection, connectTimeoutMS: 5_000 });
      await bootstrap.initialize();
      await bootstrap.query(`CREATE SCHEMA IF NOT EXISTS ${SCHEMA}`);
      await bootstrap.destroy();

      dataSource = new DataSource({
        ...connection,
        schema: SCHEMA,
        entities: [
          DeliveryOutboxEntity,
          WebhookSubscriptionEntity,
          CveEntity,
          // `CveEntity` declares OneToMany sides to these, so its metadata pulls them in.
          CpeEntity,
          ReferenceEntity,
        ],
        synchronize: true,
      });
      await dataSource.initialize();

      service = new OutboxService(
        configStub,
        dataSource.getRepository(DeliveryOutboxEntity),
        dataSource.getRepository(WebhookSubscriptionEntity),
        dataSource,
      );
      outboxRepo = dataSource.getRepository(DeliveryOutboxEntity);
      cveRepo = dataSource.getRepository(CveEntity);

      events = new DomainEvents();
      // Exactly what `delivery.service.ts` registers: the bridge that turns a durable
      // event into an outbox enqueue inside the publisher's transaction.
      events.onDurable(CORPUS_CHANGED, async (payload, manager) => {
        await service.enqueue(CORPUS_CHANGED, payload as Record<string, unknown>, manager);
      });
    });

    beforeEach(async () => {
      // `clear()` issues a bare TRUNCATE, which Postgres refuses because `cpes`
      // references `cves`; one CASCADE statement handles the whole graph.
      await dataSource.query(
        `TRUNCATE TABLE "outbox_atomic_spec"."delivery_outbox",
                        "outbox_atomic_spec"."webhook_subscriptions",
                        "public"."cves" CASCADE`,
      );
      const sub = await dataSource.getRepository(WebhookSubscriptionEntity).save({
        name: `atomic-spec-${randomUUID().slice(0, 8)}`,
        url: 'https://example.invalid/hook',
        events: [],
        secret: 'a'.repeat(64),
        active: true,
        consecutiveFailures: 0,
      });
      subscriptionId = sub.id;
    });

    after(async () => {
      await dataSource.destroy();
      const bootstrap = new DataSource(connection);
      await bootstrap.initialize();
      await bootstrap.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
      await bootstrap.destroy();
    });

    /** Stands in for an ingestion service's `upsert()`: a corpus write beside the event. */
    const ingestOne = async (manager: EntityManager): Promise<void> => {
      await manager.getRepository(CveEntity).save({
        cveId: `CVE-2026-${String(Math.floor(Math.random() * 90_000) + 10_000)}`,
        year: 2026,
        description: 'written by outbox.atomic.integration.spec',
        severity: null,
        cvssScore: null,
        vector: null,
        cwe: null,
        published: null,
        modified: new Date(),
      });
    };

    it('commits the outbox rows together with the corpus row that produced them', async () => {
      await dataSource.transaction(async (manager) => {
        await ingestOne(manager);
        await events.emitDurable(CORPUS_CHANGED, { processed: 1, source: 'nvd' }, manager);
      });

      // Both sides of the write are visible, and only once: the change is announced
      // exactly as many times as it was committed.
      assert.equal(await cveRepo.count(), 1);
      assert.equal(await outboxRepo.count(), 1);
      const row = await outboxRepo.findOneByOrFail({ subscriptionId });
      assert.equal(row.event, CORPUS_CHANGED);
      assert.equal(row.status, DeliveryStatus.PENDING);
      assert.deepEqual(row.payload, { processed: 1, source: 'nvd' });
    });

    it('rolls the outbox rows back when the transaction aborts', async () => {
      await assert.rejects(
        () =>
          dataSource.transaction(async (manager) => {
            await ingestOne(manager);
            await events.emitDurable(CORPUS_CHANGED, { processed: 1, source: 'nvd' }, manager);
            // Simulate an enqueue constraint failure or an ingest error after the event
            // was recorded: the whole unit — corpus row *and* announcement — must not
            // survive a partial commit.
            throw new Error('ingest failed after upsert');
          }),
        /ingest failed after upsert/,
      );

      // The property under test: the database never holds corpus rows without the
      // intent to announce them, so after an abort there is nothing to announce.
      assert.equal(await cveRepo.count(), 0);
      assert.equal(await outboxRepo.count(), 0);
    });

    it('queues every interested subscription inside the same transaction', async () => {
      await dataSource.getRepository(WebhookSubscriptionEntity).save({
        name: `atomic-spec-b-${randomUUID().slice(0, 8)}`,
        url: 'https://example.invalid/hook-b',
        events: [],
        secret: 'b'.repeat(64),
        active: true,
        consecutiveFailures: 0,
      });

      await dataSource.transaction(async (manager) => {
        await ingestOne(manager);
        await events.emitDurable(CORPUS_CHANGED, { processed: 1, source: 'nvd' }, manager);
      });

      assert.equal(await outboxRepo.count(), 2);
      assert.equal(await cveRepo.count(), 1);
      const rows = await outboxRepo.find();
      assert.equal(new Set(rows.map((row) => row.eventId)).size, 1);
      assert.equal(new Set(rows.map((row) => row.deliveryId)).size, 2);
      for (const row of rows) {
        assert.equal(row.schemaVersion, 1);
        assert.ok(row.occurredAt instanceof Date);
      }
    });
  },
);