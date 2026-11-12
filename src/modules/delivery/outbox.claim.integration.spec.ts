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
import { OutboxWorker } from './outbox.worker';
import type { DeliveryDestination } from './delivery-destination';
import type { Repository } from 'typeorm';

/**
 * `OutboxService.claim()` against a real PostgreSQL.
 *
 * This is the test that was missing. The claim used to be a single
 * `UPDATE ... RETURNING o.*` read back through `Repository.query()` and mapped by hand.
 * It looked right, passed type-checking, and had no test — and it was broken in
 * production: `PostgresQueryRunner` returns `[rows, rowCount]` for any UPDATE, so the
 * mapper was handed a tuple. The worker then reported `deliveryId: undefined`,
 * disabled a nonexistent subscription, and wrote `0NaN-NaN-NaN` into `next_attempt_at`.
 *
 * Nothing about that failure is visible without the real engine: the tuple shape, the
 * timestamptz-to-Date conversion, `attempts + 1`, and `FOR UPDATE SKIP LOCKED` are all
 * PostgreSQL behaviour. A fake repository cannot check any of it, and would happily have
 * agreed with the broken code. So this file talks to a database.
 *
 * The suite is skipped when none is reachable, so `npm test` still works on a machine
 * without one; it runs whenever the configured database is up.
 *
 * It works in its own PostgreSQL `schema`, created and dropped around the run. The claim
 * query selects from the global `pending` pool, so the suite needs a queue it can empty
 * freely — doing that against the application's own `delivery_outbox` would delete real
 * queued deliveries just because someone ran the test suite.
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

const SCHEMA = 'outbox_claim_spec';
// The worker suite gets its own schema rather than sharing one. Both suites clear their
// tables in `beforeEach`, and a shared schema means one suite's wipe can land inside the
// other's test — which shows up as a claim that found nothing, intermittently, and would
// be read as a bug in `claim()` rather than in the fixture.
const WORKER_SCHEMA = 'outbox_worker_spec';

/**
 * A timestamp far enough in the past that `next_attempt_at <= now()` holds *inside
 * PostgreSQL*, whatever the skew between the two clocks.
 *
 * Seeding `new Date()` is the obvious thing to do, and in this file it is a trap. `claim()`
 * compares the stored timestamp against `now()` evaluated by the database, so whether a
 * freshly inserted row is claimable depends on the database host's clock agreeing with
 * this process's. The PostgreSQL this suite runs against is a container whose clock
 * trails the Windows host by up to about a second — longer than the few milliseconds
 * between the insert and the claim. The row was therefore written with a timestamp in
 * the database's own future, sat there correctly undelivered, and the suite reported a
 * claim that "found nothing". The failure was in the fixture's clock, not in `claim()`.
 *
 * A minute in the past is past by a margin no plausible skew closes, and it is what a
 * real queued row looks like: its backoff has normally already elapsed.
 */
const alreadyDue = (): Date => new Date(Date.now() - 60_000);

/**
 * A timestamp far enough in the future that the row stays ineligible, for the same
 * reason `alreadyDue` exists.
 */
const notYetDue = (): Date => new Date(Date.now() + 60_000);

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
 * Whether a PostgreSQL is listening, determined synchronously.
 *
 * `describe`'s `skip` flag has to be known when the suite is registered, which is before
 * any async connection could complete. Spawning a sub-process for a bare TCP connect is
 * the cheap way to answer that question up front: the suite is then either fully present
 * or cleanly absent, instead of each test individually deciding it had no database.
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
    // A non-zero exit throws; the child's own stdout is irrelevant here.
    return true;
  } catch {
    return false;
  }
})();

const dataSourceOptions = {
  ...connection,
  schema: SCHEMA,
  entities: [DeliveryOutboxEntity, WebhookSubscriptionEntity],
  synchronize: true,
};

describe(
  'OutboxService.claim (real PostgreSQL)',
  { skip: reachable ? false : `no PostgreSQL listening on ${connection.host}:${connection.port}` },
  () => {
    let dataSource: DataSource;
    let service: OutboxService;
    let repo: Repository<DeliveryOutboxEntity>;
    let subscriptionId: number;

    before(async () => {
      // The schema has to exist before `synchronize` can create tables inside it.
      const bootstrap = new DataSource({ ...connection, connectTimeoutMS: 5_000 });
      await bootstrap.initialize();
      await bootstrap.query(`CREATE SCHEMA IF NOT EXISTS ${SCHEMA}`);
      await bootstrap.destroy();

      dataSource = new DataSource(dataSourceOptions);
      await dataSource.initialize();
      service = new OutboxService(
        configStub,
        dataSource.getRepository(DeliveryOutboxEntity),
        dataSource.getRepository(WebhookSubscriptionEntity),
        dataSource,
      );
      repo = dataSource.getRepository(DeliveryOutboxEntity);
    });

    beforeEach(async () => {
      await repo.clear();
      const sub = await dataSource.getRepository(WebhookSubscriptionEntity).save({
        name: `claim-spec-${randomUUID().slice(0, 8)}`,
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

    const seed = async (over: Partial<DeliveryOutboxEntity> = {}): Promise<DeliveryOutboxEntity> =>
      repo.save(
        repo.create({
          deliveryId: randomUUID(),
          subscriptionId,
          event: 'corpus.changed',
          payload: { processed: 5 },
          status: DeliveryStatus.PENDING,
          attempts: 0,
          maxAttempts: 8,
          nextAttemptAt: alreadyDue(),
          ...over,
        }),
      );

    it('returns fully populated entities, not a [rows, rowCount] tuple', async () => {
    // The regression. `Repository.query()` on an UPDATE yields a tuple whose first
    // element is an array; mapping that produced objects with undefined ids and an
    // invalid Date, which the worker then wrote straight into the table.
    const seeded = await seed();
    const [claimed] = await service.claim();

    assert.ok(claimed, 'expected a row to be claimed');
    assert.equal(claimed.id, seeded.id);
    assert.equal(claimed.deliveryId, seeded.deliveryId);
    assert.equal(claimed.subscriptionId, subscriptionId);
    assert.equal(claimed.event, 'corpus.changed');
    assert.deepEqual(claimed.payload, { processed: 5 });
  });

  it('maps timestamptz columns to real Dates', async () => {
    await seed();
    const [claimed] = await service.claim();

    // The failure that crashed the worker: `next_attempt_at` arrived as the string
    // "0NaN-NaN-NaN", and `new Date(string).getTime()` then produced NaN.
    assert.ok(claimed.nextAttemptAt instanceof Date);
    assert.ok(!Number.isNaN(claimed.nextAttemptAt.getTime()));
    assert.ok(claimed.claimedAt instanceof Date);
    assert.ok(!Number.isNaN(claimed.claimedAt.getTime()));
    assert.ok(claimed.heartbeatAt instanceof Date);
    assert.ok(!Number.isNaN(claimed.heartbeatAt.getTime()));
    assert.ok(claimed.createdAt instanceof Date);
    assert.ok(!Number.isNaN(claimed.createdAt.getTime()));
  });

  it('persists the claim and counts the attempt', async () => {
    await seed({ attempts: 2 });
    const [claimed] = await service.claim();

    assert.equal(claimed.status, DeliveryStatus.DELIVERING);
    // Counted while the row is in flight, so a worker that dies mid-attempt still burns it.
    assert.equal(claimed.attempts, 3);

    const stored = await repo.findOneByOrFail({ id: claimed.id });
    assert.equal(stored.status, DeliveryStatus.DELIVERING);
    assert.equal(stored.attempts, 3);
  });

  it('honours the batch limit and claims the oldest work first', async () => {
    // All three are already past due, so the ordering being asserted is the order of the
    // timestamps rather than of their eligibility. See `alreadyDue`.
    const base = Date.now() - 60_000;
    const older = await seed({ nextAttemptAt: new Date(base) });
    const middle = await seed({ nextAttemptAt: new Date(base + 20_000) });
    const newer = await seed({ nextAttemptAt: new Date(base + 40_000) });

    const claimed = await service.claim(2);
    assert.deepEqual(
      claimed.map((row) => row.id).sort((a, b) => a - b),
      [older.id, middle.id].sort((a, b) => a - b),
    );
    assert.ok(!claimed.some((row) => row.id === newer.id));

    const left = await repo.findOneByOrFail({ id: newer.id });
    assert.equal(left.status, DeliveryStatus.PENDING, 'the row beyond the limit stays queued');
  });

  it('leaves rows whose backoff has not elapsed alone', async () => {
    const notYet = await seed({ nextAttemptAt: notYetDue() });
    const ready = await seed();

    const claimed = await service.claim();
    assert.deepEqual(claimed.map((row) => row.id), [ready.id]);

    const deferred = await repo.findOneByOrFail({ id: notYet.id });
    assert.equal(deferred.status, DeliveryStatus.PENDING);
    assert.equal(deferred.attempts, 0, 'an ineligible row must not consume an attempt');
  });

  it('returns nothing when the queue is empty', async () => {
    assert.deepEqual(await service.claim(), []);
  });

  it('does not re-claim a row already in flight', async () => {
    await seed();
    const [first] = await service.claim();
    assert.ok(first);
    // Without a status change, this would spin and burn attempts forever.
    assert.deepEqual(await service.claim(), []);
    const stored = await repo.findOneByOrFail({ id: first.id });
    assert.equal(stored.attempts, 1, 'a second claim must not increment again');
  });

  it('never hands the same row to two concurrent workers', async () => {
    await seed();
    await seed();

    // The property `FOR UPDATE SKIP LOCKED` exists for. `skip_locked` makes a worker
    // move on to other rows instead of queueing behind a row another worker holds, so
    // instances scale out without contending.
    const [a, b] = await Promise.all([service.claim(2), service.claim(2)]);
    const claimed = [...a.map((r) => r.id), ...b.map((r) => r.id)];

    assert.equal(claimed.length, 2, 'both rows should be delivered to someone');
    assert.equal(new Set(claimed).size, 2, `rows were claimed twice: ${JSON.stringify(claimed)}`);

    for (const row of await repo.find()) {
      assert.equal(row.attempts, 1);
      assert.equal(row.status, DeliveryStatus.DELIVERING);
    }
  });

it('recovers a row left delivering by a dead worker', async () => {
      const seeded = await seed();
      // A worker that claimed the row and then died leaves it stuck in `delivering`, since
      // nothing else is permitted to claim that status. The stale window is keyed off the
      // heartbeat, so an old heartbeat is what marks it as abandoned.
      await repo.update(
        { id: seeded.id },
        {
          status: DeliveryStatus.DELIVERING,
          claimedAt: new Date(Date.now() - 60 * 60_000),
          heartbeatAt: new Date(Date.now() - 60 * 60_000),
        },
      );

      const requeued = await service.reapStale();
      assert.equal(requeued, 1);
      const stored = await repo.findOneByOrFail({ id: seeded.id });
      assert.equal(stored.status, DeliveryStatus.PENDING);
      assert.equal(stored.claimedAt, null);
      assert.equal(stored.heartbeatAt, null);
    });
  },
);

describe(
  'OutboxWorker with a subscription that goes away mid-flight (real PostgreSQL)',
  { skip: reachable ? false : `no PostgreSQL listening on ${connection.host}:${connection.port}` },
  () => {
    let dataSource: DataSource;
    let service: OutboxService;
    let worker: OutboxWorker;
    let repo: Repository<DeliveryOutboxEntity>;
    let subscriptionId: number;

    before(async () => {
      const bootstrap = new DataSource({ ...connection, connectTimeoutMS: 5_000 });
      await bootstrap.initialize();
      await bootstrap.query(`CREATE SCHEMA IF NOT EXISTS ${WORKER_SCHEMA}`);
      await bootstrap.destroy();

      dataSource = new DataSource({ ...dataSourceOptions, schema: WORKER_SCHEMA });
      await dataSource.initialize();
      service = new OutboxService(
        configStub,
        dataSource.getRepository(DeliveryOutboxEntity),
        dataSource.getRepository(WebhookSubscriptionEntity),
        dataSource,
      );
      repo = dataSource.getRepository(DeliveryOutboxEntity);
      // Refuses to open a socket. In the tests that matter the message is undeliverable,
      // and reaching the transport would be the bug rather than the assertion.
      const destination: DeliveryDestination = {
        kind: 'http-webhook',
        deliver: async () => {
          throw new Error('the transport must not be reached for an inactive subscription');
        },
      };
      worker = new OutboxWorker(
        service,
        configStub,
        dataSource.getRepository(WebhookSubscriptionEntity),
        destination,
      );
    });

    after(async () => {
      await dataSource.destroy();
      const bootstrap = new DataSource(connection);
      await bootstrap.initialize();
      await bootstrap.query(`DROP SCHEMA IF EXISTS ${WORKER_SCHEMA} CASCADE`);
      await bootstrap.destroy();
    });

    beforeEach(async () => {
      await repo.clear();
      await dataSource.getRepository(WebhookSubscriptionEntity).clear();
      const sub = await dataSource.getRepository(WebhookSubscriptionEntity).save({
        name: `worker-spec-${randomUUID().slice(0, 8)}`,
        url: 'https://example.invalid/hook',
        events: [],
        secret: 'a'.repeat(64),
        active: true,
        consecutiveFailures: 0,
      });
      subscriptionId = sub.id;
    });

    /**
     * The worker's per-message step. Reached through a cast because it is private, and
     * because the sequence under test cannot be produced any other way: the row is already
     * claimed, so `poll()` will not hand it out again.
     */
    const deliverOne = (row: DeliveryOutboxEntity): Promise<void> =>
      (worker as unknown as { deliver(row: DeliveryOutboxEntity): Promise<void> }).deliver(row);

    const queue = (): Promise<DeliveryOutboxEntity> =>
      repo.save(
        repo.create({
          deliveryId: randomUUID(),
          subscriptionId,
          event: 'corpus.changed',
          payload: {},
          status: DeliveryStatus.PENDING,
          attempts: 0,
          maxAttempts: 3,
          nextAttemptAt: alreadyDue(),
        }),
      );

    it('delivers a message whose subscription is still active', async () => {
      const queued = await queue();
      let requestBody = '';
      // Replaces the throwing stub for this one test, which does expect the transport.
      worker.register({
        kind: 'http-webhook',
        deliver: async (request) => {
          requestBody = request.body;
          return { ok: true, status: 204 };
        },
      });

      const [claimed] = await service.claim();
      await deliverOne(claimed);

      const stored = await repo.findOneByOrFail({ id: queued.id });
      assert.equal(stored.status, DeliveryStatus.DELIVERED);
      assert.ok(stored.deliveredAt instanceof Date);
      const envelope = JSON.parse(requestBody) as {
        schemaVersion: number;
        eventId: string;
        deliveryId: string;
        occurredAt: string;
        data: Record<string, unknown>;
      };
      assert.equal(envelope.schemaVersion, 1);
      assert.equal(envelope.eventId, claimed.deliveryId);
      assert.equal(envelope.deliveryId, claimed.deliveryId);
      assert.equal(envelope.occurredAt, claimed.createdAt.toISOString());
      assert.deepEqual(envelope.data, {});
    });

    it('closes out the message instead of stranding it in flight forever', async () => {
      // The regression. Found by smoke-testing the disable path: an operator disables a
      // subscription while one of its messages is `delivering`. The worker noticed, called
      // `disable()` — which only sweeps `pending` rows — and returned. The row stayed
      // `delivering`, invisible to every claim, until the stale reaper eventually moved it
      // back to `pending` and the worker handed it straight back. An attempt burned every
      // reaper window, forever, with no terminal state for an operator to see.
      const queued = await queue();

      const [claimed] = await service.claim();
      assert.equal(claimed.status, DeliveryStatus.DELIVERING);

      // The subscription is switched off while that message is in flight.
      await dataSource
        .getRepository(WebhookSubscriptionEntity)
        .update({ id: subscriptionId }, { active: false });

      await deliverOne(claimed);

      const stored = await repo.findOneByOrFail({ id: queued.id });
      assert.equal(
        stored.status,
        DeliveryStatus.DEAD,
        'the message must reach a terminal state, not wait for the stale reaper',
      );
      assert.match(stored.lastError ?? '', /inactive/);
      assert.equal(stored.claimedAt, null);
      assert.equal(stored.heartbeatAt, null);
    });

    it('settles again on a later visit rather than accumulating attempts', async () => {
      const queued = await queue();
      const [claimed] = await service.claim();
      await dataSource
        .getRepository(WebhookSubscriptionEntity)
        .update({ id: subscriptionId }, { active: false });
      await deliverOne(claimed);

      // Force the row back into the queue, as the stale reaper eventually would.
      await repo.update({ id: queued.id }, { status: DeliveryStatus.PENDING });

      const [again] = await service.claim();
      await deliverOne(again);

      const stored = await repo.findOneByOrFail({ id: queued.id });
      assert.equal(stored.status, DeliveryStatus.DEAD);
      assert.equal((await service.claim()).length, 0, 'a retired message is never re-claimed');
    });
  },
);