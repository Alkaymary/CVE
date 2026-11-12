import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { OutboxService, backoffMs } from './outbox.service';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
import { runWithTenant } from '../../core/tenancy/tenant-context';
import { DeliveryChannel, DeliveryOutboxEntity, DeliveryStatus } from './delivery-outbox.entity';
import { EmailSubscriptionEntity } from './email-subscription.entity';
import {
  computeSignature,
  generateSecret,
  parseRetryAfterSeconds,
  signRequest,
  signaturesMatch,
  verifySignature,
} from './webhook-signing';
import { HttpWebhookDestination } from './http-webhook.destination';
import {
  assertResolvablePublicHost,
  assertWebhookUrl,
  isPrivateAddress,
  normaliseAddress,
} from './webhook-url';
import type { ConfigService } from '@nestjs/config';
import type { DataSource, EntityManager, Repository } from 'typeorm';

/**
 * Coverage for the delivery layer's decision logic: who gets queued, how a retry is
 * scheduled, when a subscription is switched off, and whether a receiver could trust a
 * request.
 *
 * The repositories are faked rather than run against Postgres. These properties are
 * policy, not database behaviour, and a fake forces them to be exercised instead of
 * waited for. The one thing deliberately *not* faked is the claim query: `SKIP LOCKED`
 * semantics and concurrent-claim safety need a real Postgres, so they are named as an
 * open gap in ADR-0006 rather than being faked into a false pass.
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

type SubRepo = Pick<
  Repository<WebhookSubscriptionEntity>,
  'find' | 'findOne' | 'save' | 'update' | 'increment'
>;

class FakeSubscriptionRepo {
  rows: WebhookSubscriptionEntity[] = [];
  private nextId = 1;

  find = async (opts?: { where?: { active?: boolean } }): Promise<WebhookSubscriptionEntity[]> => {
    const all = [...this.rows];
    return opts?.where?.active === undefined
      ? all
      : all.filter((row) => row.active === opts.where!.active);
  };

  findOne = async (opts: { where: { id: number } }): Promise<WebhookSubscriptionEntity | null> =>
    this.rows.find((row) => row.id === opts.where.id) ?? null;

  save = async <T extends WebhookSubscriptionEntity>(row: T): Promise<T> => {
    if (!row.id) {
      row.id = this.nextId++;
      this.rows.push(row);
    }
    return row;
  };

  update = async (
    criteria: { id: number },
    patch: Partial<WebhookSubscriptionEntity>,
  ): Promise<{ affected: number }> => {
    const row = this.rows.find((candidate) => candidate.id === criteria.id);
    if (!row) {
      return { affected: 0 };
    }
    Object.assign(row, patch);
    return { affected: 1 };
  };

  increment = async (
    criteria: { id: number },
    column: 'consecutiveFailures',
    amount: number,
  ): Promise<void> => {
    const row = this.rows.find((candidate) => candidate.id === criteria.id);
    if (row) {
      row[column] += amount;
    }
  };

  seed(row: Partial<WebhookSubscriptionEntity>): WebhookSubscriptionEntity {
    const seeded = {
      active: true,
      events: [],
      consecutiveFailures: 0,
      secret: 's',
      url: 'https://receiver.example/hook',
      name: 'sub',
      ...row,
      id: this.nextId++,
    } as WebhookSubscriptionEntity;
    this.rows.push(seeded);
    return seeded;
  }
}

class FakeOutboxRepo {
  rows: DeliveryOutboxEntity[] = [];

  create = (row: Partial<DeliveryOutboxEntity>): DeliveryOutboxEntity =>
    row as DeliveryOutboxEntity;

  save = async (rows: DeliveryOutboxEntity[]): Promise<DeliveryOutboxEntity[]> => {
    for (const row of rows) {
      if (!row.id) {
        row.id = this.rows.length + 1;
      }
      this.rows.push(row);
    }
    return rows;
  };

  update = async (
    criteria: Partial<DeliveryOutboxEntity>,
    patch: Partial<DeliveryOutboxEntity>,
  ): Promise<{ affected: number }> => {
    const matches = this.rows.filter((row) =>
      Object.entries(criteria).every(
        ([key, value]) =>
          value === undefined ||
          (row as unknown as Record<string, unknown>)[key] === value,
      ),
    );
    matches.forEach((row) => Object.assign(row, patch));
    return { affected: matches.length };
  };

  find = async (): Promise<DeliveryOutboxEntity[]> => [...this.rows].reverse();

  query = async (): Promise<Array<Record<string, unknown>>> => [];

  createQueryBuilder = () => {
    const builder = {
      select: () => builder,
      addSelect: () => builder,
      groupBy: () => builder,
      getRawMany: async () => [],
    };
    return builder;
  };
}

/**
 * `claim()` runs a real transaction, so it is deliberately not driven through the fakes
 * above: `SKIP LOCKED`, `attempts + 1` and timestamptz round-tripping are database
 * behaviour, and a fake would agree with a broken implementation — which is exactly how
 * the original `UPDATE ... RETURNING` version shipped with `undefined` ids. The
 * integration spec (`outbox.claim.integration.spec.ts`) covers it against Postgres. This
 * stub exists only so the wiring is provably present.
 */
class ClaimNotFaked {
  transaction = async (): Promise<never> => {
    throw new Error('claim() is covered by outbox.claim.integration.spec.ts, not here');
  };
}

describe('outbox backoff policy', () => {
  const options = { baseBackoffMs: 1_000, maxBackoffMs: 8_000 };
  const noJitter = () => 1;

  it('grows exponentially', () => {
    assert.equal(backoffMs(1, options, null, noJitter), 1_000);
    assert.equal(backoffMs(2, options, null, noJitter), 2_000);
    assert.equal(backoffMs(3, options, null, noJitter), 4_000);
    assert.equal(backoffMs(4, options, null, noJitter), 8_000);
  });

  it('never exceeds the ceiling however large the attempt count', () => {
    assert.equal(backoffMs(50, options, null, noJitter), 8_000);
  });

  it('prefers a receiver hint over our own curve', () => {
    assert.equal(backoffMs(1, options, 2_000), 2_000);
  });

  it('clamps a hint that would park the message unreasonably long', () => {
    assert.equal(backoffMs(1, options, 10_000_000), 8_000);
  });

  it('honours a zero-second hint, which means retry now', () => {
    assert.equal(backoffMs(5, options, 0), 0);
  });

  it('spreads retries so a shared outage cannot become a retry storm', () => {
    const low = backoffMs(6, options, null, () => 0);
    const high = backoffMs(6, options, null, () => 1);
    assert.ok(low < high, `${low} should be below ${high}`);
    assert.ok(low >= options.baseBackoffMs);
  });
});

describe('webhook signing', () => {
  const secret = 'topsecret';
  const body = '{"event":"corpus.changed"}';

  it('produces a header the receiver can verify', () => {
    const { signature } = signRequest(secret, body, 1_700_000_000_000);
    assert.equal(verifySignature(secret, body, signature, 1_700_000_000_000).valid, true);
  });

  it('rejects a payload altered in transit', () => {
    const { signature } = signRequest(secret, body);
    assert.equal(verifySignature(secret, `${body} `, signature).valid, false);
  });

  it('rejects a payload signed with the wrong secret', () => {
    const { signature } = signRequest('other-secret', body);
    const check = verifySignature(secret, body, signature);
    assert.equal(check.valid, false);
    assert.match(check.reason ?? '', /does not match/);
  });

  it('rejects a replayed request outside the tolerance window', () => {
    const { signature } = signRequest(secret, body, Date.now() - 3_600_000);
    const check = verifySignature(secret, body, signature);
    assert.equal(check.valid, false);
    assert.match(check.reason ?? '', /tolerance/);
  });

  it('accepts a retry inside the window, since retries are legitimate', () => {
    const now = 1_700_000_000_000;
    const { signature } = signRequest(secret, body, now - 30_000);
    assert.equal(verifySignature(secret, body, signature, now).valid, true);
  });

  it('rejects a malformed header instead of throwing', () => {
    assert.equal(verifySignature(secret, body, 'garbage').valid, false);
    assert.equal(verifySignature(secret, body, '').valid, false);
  });

  it('binds the signature to the timestamp', () => {
    const a = computeSignature(secret, body, 1_700_000_000);
    const b = computeSignature(secret, body, 1_700_000_001);
    assert.notEqual(a, b);
  });

  it('compares without leaking length through timing', () => {
    assert.equal(signaturesMatch('abc', 'abc'), true);
    assert.equal(signaturesMatch('abc', 'abcd'), false);
    assert.equal(signaturesMatch('', ''), false);
  });

  it('generates a distinct high-entropy secret per subscription', () => {
    const secrets = new Set(Array.from({ length: 50 }, generateSecret));
    assert.equal(secrets.size, 50);
    for (const value of secrets) {
      assert.match(value, /^[0-9a-f]{64}$/);
    }
  });
});

describe('Retry-After parsing', () => {
  it('accepts the delay-seconds form', () => {
    assert.equal(parseRetryAfterSeconds('120'), 120_000);
    assert.equal(parseRetryAfterSeconds('0'), 0);
  });

  it('ignores the HTTP-date form and falls back to our own backoff', () => {
    assert.equal(parseRetryAfterSeconds('Wed, 21 Oct 2026 07:28:00 GMT'), null);
  });

  it('returns null for absent or nonsensical values', () => {
    assert.equal(parseRetryAfterSeconds(null), null);
    assert.equal(parseRetryAfterSeconds(''), null);
    assert.equal(parseRetryAfterSeconds('-5'), null);
  });
});

describe('OutboxService', () => {
  let service: OutboxService;
  let outboxRepo: FakeOutboxRepo;
  let subs: FakeSubscriptionRepo;
  let emailSubs: FakeSubscriptionRepo;
  const claimGuard = new ClaimNotFaked();

  const build = (): void => {
    outboxRepo = new FakeOutboxRepo();
    subs = new FakeSubscriptionRepo();
    emailSubs = new FakeSubscriptionRepo();
    service = new OutboxService(
      configStub,
      outboxRepo as unknown as Repository<DeliveryOutboxEntity>,
      subs as unknown as SubRepo,
      claimGuard as unknown as DataSource,
      undefined,
      emailSubs as unknown as Repository<EmailSubscriptionEntity>,
    );
  };

  /**
   * A claimed, in-flight row. It is registered in the fake repository immediately,
   * because that is the state the worker is in when it reports an outcome: the row is
   * already stored and the service's update has to match it on id *and* status. Pushing
   * it into the repo is what lets the conditional-update behaviour be exercised.
   */
  const row = (overrides: Partial<DeliveryOutboxEntity> = {}): DeliveryOutboxEntity => {
    const created = {
      id: outboxRepo.rows.length + 1,
      deliveryId: `d-${outboxRepo.rows.length + 1}`,
      subscriptionId: 1,
      channel: DeliveryChannel.HttpWebhook,
      event: 'corpus.changed',
      payload: {},
      status: DeliveryStatus.DELIVERING,
      attempts: 1,
      maxAttempts: 3,
      nextAttemptAt: new Date(),
      claimedAt: new Date(),
      heartbeatAt: new Date(),
      lastError: null,
      responseStatus: null,
      deliveredAt: null,
      createdAt: new Date(),
      ...overrides,
    } as DeliveryOutboxEntity;
    outboxRepo.rows.push(created);
    return created;
  };

  beforeEach(build);

  describe('claim', () => {
    it('runs inside a transaction, and says where it is actually tested', async () => {
      // Not a behavioural assertion — the behaviour needs a real database. This pins the
      // wiring so the claim path cannot silently stop using a transaction at all.
      await assert.rejects(() => service.claim(), /integration\.spec\.ts/);
    });
  });

  describe('enqueue', () => {
    it('queues one message per active subscription', async () => {
      subs.seed({ name: 'A' });
      subs.seed({ name: 'B' });
      assert.equal(await service.enqueue('corpus.changed', { processed: 5 }), 2);
      assert.equal(outboxRepo.rows.length, 2);
    });

    it('shares one event identity across targets without sharing delivery ids', async () => {
      subs.seed({ name: 'A' });
      subs.seed({ name: 'B' });
      await service.enqueue('corpus.changed', { processed: 5 });

      const [first, second] = outboxRepo.rows;
      assert.ok(first.eventId);
      assert.equal(first.eventId, second.eventId);
      assert.notEqual(first.deliveryId, second.deliveryId);
      assert.equal(first.schemaVersion, 1);
      assert.ok(first.occurredAt instanceof Date);
      assert.equal(first.occurredAt?.getTime(), second.occurredAt?.getTime());
    });

    it('queues email subscriptions with the email channel', async () => {
      emailSubs.seed({ name: 'Security mailbox' });
      assert.equal(await service.enqueue('corpus.changed', { processed: 5 }), 1);
      assert.equal(outboxRepo.rows[0].channel, DeliveryChannel.Email);
    });

    it('skips inactive subscriptions', async () => {
      subs.seed({ active: false });
      assert.equal(await service.enqueue('corpus.changed', {}), 0);
      assert.equal(outboxRepo.rows.length, 0);
    });

    it('treats an empty event filter as everything', async () => {
      subs.seed({ events: [] });
      assert.equal(await service.enqueue('anything.at.all', {}), 1);
    });

    it('honours an explicit event filter', async () => {
      subs.seed({ events: ['corpus.changed'] });
      assert.equal(await service.enqueue('some.other.event', {}), 0);
      assert.equal(await service.enqueue('corpus.changed', {}), 1);
    });

    it('scopes department channels to their own department', async () => {
      subs.seed({ name: 'dept 1', workspaceId: 1 });
      subs.seed({ name: 'dept 2', workspaceId: 2 });
      subs.seed({ name: 'platform', workspaceId: null });

      // Outside a department there is no department event to deliver: only the
      // platform-wide channel hears it.
      assert.equal(await service.enqueue('asset.created', { assetId: 1 }), 1);
      assert.deepEqual(outboxRepo.rows.map((row) => row.subscriptionId), [3]);

      outboxRepo.rows.length = 0;
      await runWithTenant({ workspaceId: 1, dataSource: {} as never }, async () => {
        assert.equal(await service.enqueue('asset.created', { assetId: 1 }), 2);
      });
      assert.deepEqual(
        outboxRepo.rows.map((row) => row.subscriptionId).sort((a, b) => a - b),
        [1, 3],
        'the department channel and the platform channel, never the sibling department',
      );
    });

    it('skips department channels when extension policy disables the capability', async () => {
      const policy = {
        view: async (workspaceId: number) => ({
          workspaceId,
          allowWebhook: workspaceId !== 1,
          allowEmail: true,
          allowTelegram: true,
          allowAi: true,
          source: 'stored' as const,
          updatedAt: null,
          updatedBy: null,
        }),
      };
      const gated = new OutboxService(
        configStub,
        outboxRepo as unknown as Repository<DeliveryOutboxEntity>,
        subs as unknown as SubRepo,
        claimGuard as unknown as DataSource,
        undefined,
        emailSubs as unknown as Repository<EmailSubscriptionEntity>,
        undefined,
        policy as never,
      );
      subs.seed({ name: 'dept 1', workspaceId: 1 });
      subs.seed({ name: 'platform', workspaceId: null });
      outboxRepo.rows.length = 0;
      await runWithTenant({ workspaceId: 1, dataSource: {} as never }, async () => {
        assert.equal(await gated.enqueue('asset.created', { assetId: 1 }), 1);
      });
      assert.deepEqual(
        outboxRepo.rows.map((row) => row.subscriptionId),
        [2],
        'policy-disabled department channel is skipped; platform channel still receives',
      );
    });

    it('filters advisories by severity without hiding events that have none', async () => {
      subs.seed({ name: 'criticals', events: ['vulnerability.created', 'asset.created'], severities: ['critical'] });

      assert.equal(await service.enqueue('vulnerability.created', { severity: 'critical' }), 1);
      outboxRepo.rows.length = 0;

      assert.equal(await service.enqueue('vulnerability.created', { severity: 'low' }), 0);
      assert.equal(await service.enqueue('asset.created', { assetId: 9 }), 1);
    });

    it('gives every message a distinct id for receiver-side de-duplication', async () => {
      subs.seed({});
      await service.enqueue('corpus.changed', {});
      await service.enqueue('corpus.changed', {});
      const ids = outboxRepo.rows.map((r) => r.deliveryId);
      const eventIds = outboxRepo.rows.map((r) => r.eventId);
      assert.equal(new Set(ids).size, 2);
      assert.equal(new Set(eventIds).size, 2);
      for (const id of ids) {
        assert.match(id, /^[0-9a-f-]{36}$/);
      }
    });

    it('records the payload so delivery survives the process that queued it', async () => {
      subs.seed({});
      await service.enqueue('corpus.changed', { processed: 42, source: 'nvd' });
      assert.deepEqual(outboxRepo.rows[0].payload, { processed: 42, source: 'nvd' });
    });

    it('queues the message as immediately due', async () => {
      subs.seed({});
      await service.enqueue('corpus.changed', {});
      assert.ok(outboxRepo.rows[0].nextAttemptAt.getTime() <= Date.now());
      assert.equal(outboxRepo.rows[0].status, DeliveryStatus.PENDING);
    });

    it('joins the caller\u2019s transaction when a manager is passed', async () => {
      // The default repositories hold one subscription each; the manager's repositories
      // hold entirely different ones. Which row lands in which fake therefore proves
      // which repository the read and the write actually went through.
      subs.seed({ name: 'default-repo-sub' });
      const managerSubs = new FakeSubscriptionRepo();
      const managerOutbox = new FakeOutboxRepo();
      managerSubs.seed({ name: 'txn-sub' });

      const manager = {
        getRepository: (entity: unknown) =>
          entity === WebhookSubscriptionEntity ? managerSubs : managerOutbox,
      } as unknown as EntityManager;

      assert.equal(await service.enqueue('corpus.changed', {}, manager), 1);
      assert.equal(outboxRepo.rows.length, 0, 'default outbox repository must stay untouched');
      assert.equal(managerOutbox.rows.length, 1);
      assert.equal(managerOutbox.rows[0].subscriptionId, 1);
    });
  });

  describe('failure handling', () => {
    it('reschedules a retryable failure instead of losing the message', async () => {
      const target = row();
      await service.markFailed(target, { ok: false, status: 500, detail: 'boom' });
      assert.equal(target.status, DeliveryStatus.PENDING);
      assert.equal(target.responseStatus, 500);
      assert.equal(target.lastError, 'boom');
    });

    it('marks a message dead once its attempt budget is spent', async () => {
      const status = await service.markFailed(row({ attempts: 3, maxAttempts: 3 }), {
        ok: false,
        status: 500,
      });
      assert.equal(status, DeliveryStatus.DEAD);
    });

    it('leaves no in-flight markers on a dead message', async () => {
      // A heartbeat means "a worker is on this right now". Once the row is dead that is
      // false, and the leftover timestamp makes a dead message read as in-flight in the
      // delivery history — the same shape `retire()` has to avoid.
      const target = row({ attempts: 3, maxAttempts: 3 });
      await service.markFailed(target, { ok: false, status: 422, permanent: true });

      assert.equal(target.status, DeliveryStatus.DEAD);
      assert.equal(target.claimedAt, null);
      assert.equal(target.heartbeatAt, null);
    });

    it('keeps the heartbeat while the message is still going to be retried', async () => {
      const target = row({ attempts: 1, maxAttempts: 3 });
      await service.markFailed(target, { ok: false, status: 500 });

      assert.equal(target.status, DeliveryStatus.PENDING);
      assert.ok(target.heartbeatAt instanceof Date);
    });

    it('truncates an oversized error so a proxy page cannot bloat the table', async () => {
      const target = row();
      await service.markFailed(target, { ok: false, status: 502, detail: 'x'.repeat(5_000) });
      assert.ok(target.lastError!.length <= 51);
    });

    it('schedules the retry into the future', async () => {
      const target = row({ attempts: 1 });
      await service.markFailed(target, { ok: false, status: 500 });
      assert.ok(target.nextAttemptAt.getTime() > Date.now());
    });

    it('respects a receiver hint when rescheduling', async () => {
      const target = row({ attempts: 1 });
      // 2s is below this suite's 8s ceiling, so the hint is honoured verbatim rather
      // than clamped.
      await service.markFailed(target, { ok: false, status: 429 }, 2_000);
      const wait = target.nextAttemptAt.getTime() - Date.now();
      assert.ok(wait > 1_500 && wait <= 2_000, `waited ${wait}ms`);
    });

    it('clamps an oversized hint to the configured ceiling', async () => {
      const target = row({ attempts: 1 });
      await service.markFailed(target, { ok: false, status: 429 }, 3_600_000);
      const wait = target.nextAttemptAt.getTime() - Date.now();
      assert.ok(wait <= 8_000, `waited ${wait}ms, ceiling is 8000`);
    });

    it('counts consecutive failures and disables a dead subscription', async () => {
      const sub = subs.seed({ consecutiveFailures: 0 });
      for (let attempt = 1; attempt <= 3; attempt += 1) {
        // maxAttempts stays above the attempt number so each failure is retryable and
        // therefore counts towards the disable threshold.
        await service.markFailed(
          row({ attempts: attempt, maxAttempts: 10, subscriptionId: sub.id }),
          { ok: false, status: 500 },
        );
      }
      assert.equal(sub.active, false);
      assert.match(sub.disabledReason ?? '', /consecutive/);
      assert.ok(sub.disabledAt instanceof Date);
    });

    it('does not blame the subscription for a message that exhausted its budget', async () => {
      const sub = subs.seed({ consecutiveFailures: 0 });
      // This message is dead, not the endpoint's fault beyond this one: a permanently
      // malformed payload fails every attempt. Counting it would disable a healthy
      // subscription over a single bad message.
      const status = await service.markFailed(
        row({ attempts: 3, maxAttempts: 3, subscriptionId: sub.id }),
        { ok: false, status: 400 },
      );
      assert.equal(status, DeliveryStatus.DEAD);
      assert.equal(sub.consecutiveFailures, 0);
      assert.equal(sub.active, true);
    });

    it('retires a permanently rejected message without spending its retry budget', async () => {
      const sub = subs.seed({ consecutiveFailures: 0 });
      const target = row({ attempts: 1, maxAttempts: 8, subscriptionId: sub.id });
      const status = await service.markFailed(target, {
        ok: false,
        status: 404,
        detail: 'no such hook',
        permanent: true,
      });
      assert.equal(status, DeliveryStatus.DEAD);
      assert.equal(target.lastError, 'no such hook');
      // First attempt, eight allowed: it still went straight to dead, because a 404 is
      // answered identically forever.
      assert.equal(sub.consecutiveFailures, 0);
      assert.equal(sub.active, true);
    });

    it('keeps a subscription alive while failures are not yet consecutive', async () => {
      const sub = subs.seed({ consecutiveFailures: 0 });
      await service.markFailed(row({ attempts: 1, subscriptionId: sub.id }), { ok: false });
      await service.markDelivered(row({ subscriptionId: sub.id }), { ok: true, status: 200 });
      await service.markFailed(row({ attempts: 1, subscriptionId: sub.id }), { ok: false });
      assert.equal(sub.active, true);
    });

    it('retires the queued messages of a subscription it switches off', async () => {
      const sub = subs.seed({});
      await service.enqueue('corpus.changed', {});
      const queued = outboxRepo.rows[0];
      await service.disable(sub.id, 'operator disabled');
      assert.equal(queued.status, DeliveryStatus.DEAD);
      assert.match(queued.lastError ?? '', /subscription disabled/);
    });

    it('leaves the message it was asked to disable alone when it is already in flight', async () => {
      // The documented reason `disable()` cannot retire `delivering` rows: this one is
      // mid-request, and `retire()` is what closes it.
      const sub = subs.seed({});
      await service.enqueue('corpus.changed', {});
      const inFlight = outboxRepo.rows[0];
      inFlight.status = DeliveryStatus.DELIVERING;

      await service.disable(sub.id, 'operator disabled');
      assert.equal(inFlight.status, DeliveryStatus.DELIVERING);
    });
  });

  describe('retire', () => {
    it('closes out the in-flight message its subscription can no longer accept', async () => {
      const sub = subs.seed({});
      const target = row({ subscriptionId: sub.id, status: DeliveryStatus.DELIVERING });
      await outboxRepo.save([target]);

      await service.retire(target, 'subscription inactive before delivery');

      assert.equal(target.status, DeliveryStatus.DEAD);
      assert.match(target.lastError ?? '', /subscription inactive/);
      // The in-flight bookkeeping is cleared, so nothing is left claiming to hold this row.
      assert.equal(target.claimedAt, null);
      assert.equal(target.heartbeatAt, null);
    });

    it('cannot retire a row another worker has already settled', async () => {
      // The guard that keeps a late `retire()` from overwriting a real delivery result:
      // `markDelivered` moves the row out of `delivering`, after which this must be a no-op.
      const target = row({ status: DeliveryStatus.DELIVERING });
      await outboxRepo.save([target]);
      await service.markDelivered(target, { ok: true, status: 200 });

      await service.retire(target, 'too late');

      assert.equal(target.status, DeliveryStatus.DELIVERED);
      assert.equal(target.lastError, null);
    });

    it('truncates an oversized reason', async () => {
      const target = row({ status: DeliveryStatus.DELIVERING });
      await outboxRepo.save([target]);
      await service.retire(target, 'x'.repeat(5_000));
      assert.ok((target.lastError ?? '').length <= 51);
    });
  });

  describe('success handling', () => {
    it('marks delivered and clears the failure counter', async () => {
      const sub = subs.seed({ consecutiveFailures: 4 });
      const target = row({ subscriptionId: sub.id });
      await service.markDelivered(target, { ok: true, status: 204 });
      assert.equal(target.status, DeliveryStatus.DELIVERED);
      assert.equal(sub.consecutiveFailures, 0);
      assert.ok(target.deliveredAt instanceof Date);
    });

    it('leaves no error text on a delivered message', async () => {
      const target = row();
      await service.markDelivered(target, { ok: true, status: 200 });
      assert.equal(target.lastError, null);
    });
  });

  describe('operator retry', () => {
    it('requeues a dead message', async () => {
      const target = row({ status: DeliveryStatus.DEAD, deliveryId: 'dead-1' });
      assert.equal(await service.retryNow('dead-1'), true);
      assert.equal(target.status, DeliveryStatus.PENDING);
      assert.equal(target.attempts, 0);
    });

    it('refuses to requeue a message still in flight', async () => {
      row({ status: DeliveryStatus.DELIVERING, deliveryId: 'live-1' });
      assert.equal(await service.retryNow('live-1'), false);
    });

    it('reports false for an unknown delivery id', async () => {
      row({ status: DeliveryStatus.DEAD, deliveryId: 'real-1' });
      assert.equal(await service.retryNow('nope'), false);
    });

    it('refuses to requeue a pending message that is already scheduled', async () => {
      row({ status: DeliveryStatus.PENDING, deliveryId: 'queued-1' });
      assert.equal(await service.retryNow('queued-1'), false);
    });

    it('refuses to requeue a message already delivered', async () => {
      row({ status: DeliveryStatus.DELIVERED, deliveryId: 'done-1' });
      assert.equal(await service.retryNow('done-1'), false);
    });
  });
});

describe('HttpWebhookDestination', () => {
  const build = (fetchImpl: unknown): HttpWebhookDestination =>
    new HttpWebhookDestination(fetchImpl as typeof fetch, { allowPrivateAddresses: true });

  const request = {
    url: 'https://receiver.example/hook',
    event: 'corpus.changed',
    body: '{"a":1}',
    signatureHeader: 't=1,v1=deadbeef',
    deliveryId: 'd-1',
    attempt: 1,
    timeoutMs: 1_000,
    secret: 's',
  };

  interface Recorded {
    calls: Array<[string, Record<string, unknown>]>;
  }

  const stubFetch = (
    status: number,
    headers: Record<string, string> = {},
  ): { impl: (url: string, init: Record<string, unknown>) => Promise<Response>; log: Recorded } => {
    const log: Recorded = { calls: [] };
    const impl = async (url: string, init: Record<string, unknown>) => {
      log.calls.push([url, init]);
      return {
        status,
        headers: { get: (key: string) => headers[key.toLowerCase()] ?? null },
        text: async () => 'ok',
      } as unknown as Response;
    };
    return { impl, log };
  };

  it('treats any 2xx as success', async () => {
    const { impl } = stubFetch(204);
    const result = await build(impl).deliver(request);
    assert.equal(result.ok, true);
    assert.equal(result.status, 204);
  });

  it('treats a redirect as a failure and does not follow it', async () => {
    const { impl, log } = stubFetch(302);
    const result = await build(impl).deliver(request);
    assert.equal(result.ok, false);
    assert.equal(log.calls[0][1].redirect, 'manual');
  });

  it('reports a 5xx as retryable and captures the body', async () => {
    const { impl } = stubFetch(503);
    const result = await build(impl).deliver(request);
    assert.equal(result.ok, false);
    assert.match(result.detail ?? '', /503/);
  });

  it('passes a Retry-After hint to the scheduler', async () => {
    const { impl } = stubFetch(429, { 'retry-after': '60' });
    const result = await build(impl).deliver(request);
    assert.equal(result.retryAfterMs, 60_000);
  });

  it('sends the signature and de-duplication headers', async () => {
    const { impl, log } = stubFetch(200);
    await build(impl).deliver(request);
    const headers = log.calls[0][1].headers as Record<string, string>;
    assert.equal(headers['x-cvem-signature'], 't=1,v1=deadbeef');
    assert.equal(headers['x-cvem-delivery-id'], 'd-1');
    assert.equal(headers['x-cvem-event'], 'corpus.changed');
  });

  it('sends the exact bytes that were signed', async () => {
    const { impl, log } = stubFetch(200);
    await build(impl).deliver(request);
    assert.equal(log.calls[0][1].body, request.body);
  });

  it('treats a transport error as retryable rather than dropping the message', async () => {
    const impl = async () => {
      throw new Error('ECONNREFUSED');
    };
    const result = await build(impl).deliver(request);
    assert.equal(result.ok, false);
    assert.match(result.detail ?? '', /ECONNREFUSED/);
  });

  it('reports a timeout as a retryable failure, not a crash', async () => {
    const impl = async () => {
      const error = new Error('aborted');
      error.name = 'AbortError';
      throw error;
    };
    const result = await build(impl).deliver(request);
    assert.equal(result.ok, false);
    assert.match(result.detail ?? '', /timeout/);
  });

  it('carries no status when no request ever completed', async () => {
    const impl = async () => {
      throw new Error('DNS failure');
    };
    const result = await build(impl).deliver(request);
    assert.equal(result.status, null);
  });

  it('marks a deterministic client rejection permanent so it stops consuming retries', async () => {
    const { impl } = stubFetch(400);
    const result = await build(impl).deliver(request);
    assert.equal(result.permanent, true);
  });

  it('keeps a throttled request retryable', async () => {
    const { impl } = stubFetch(429);
    assert.equal((await build(impl).deliver(request)).permanent, false);
  });

  it('keeps a server error retryable', async () => {
    const { impl } = stubFetch(500);
    assert.equal((await build(impl).deliver(request)).permanent, false);
  });
});

describe('outbound URL policy', () => {
  const resolverFor = (...addresses: string[]) => async (): Promise<Array<{ address: string }>> =>
    addresses.map((address) => ({ address }));

  it('classifies the addresses that turn a webhook into an SSRF primitive', () => {
    for (const blocked of [
      '127.0.0.1', // loopback
      '10.1.2.3', // RFC1918
      '172.16.0.9', // RFC1918
      '172.31.255.254', // RFC1918 upper bound
      '192.168.1.1', // RFC1918
      '169.254.169.254', // cloud metadata
      '100.64.0.1', // carrier-grade NAT
      '0.0.0.0', // this-network
      '::1', // IPv6 loopback
      'fd00::1', // IPv6 unique-local
      'fe80::1', // IPv6 link-local
      '::ffff:127.0.0.1', // IPv4-mapped loopback
    ]) {
      assert.equal(isPrivateAddress(normaliseAddress(blocked)), true, `${blocked} should be blocked`);
    }
  });

  it('leaves ordinary public addresses alone', () => {
    for (const allowed of ['93.184.216.34', '8.8.8.8', '2606:2800:220:1:248:1893:25c8:1946']) {
      assert.equal(isPrivateAddress(normaliseAddress(allowed)), false, `${allowed} should be allowed`);
    }
  });

  it('refuses a private literal at registration time', () => {
    assert.throws(
      () => assertWebhookUrl('http://169.254.169.254/latest/meta-data/'),
      /not a public address/,
    );
  });

  it('refuses localhost by name and by literal', () => {
    assert.throws(() => assertWebhookUrl('http://localhost:3100/x'), /not a public address/);
    assert.throws(() => assertWebhookUrl('http://127.0.0.1:3100/x'), /not a public address/);
  });

  it('refuses a non-http scheme and embedded credentials', () => {
    assert.throws(() => assertWebhookUrl('file:///etc/passwd'), /http or https/);
    assert.throws(() => assertWebhookUrl('https://user:pw@receiver.example/x'), /credentials/);
  });

  it('accepts an ordinary public https destination', () => {
    assert.equal(assertWebhookUrl('https://receiver.example/hook').hostname, 'receiver.example');
  });

  it('refuses a hostname that resolves to a private address', async () => {
    await assert.rejects(
      assertResolvablePublicHost('sneaky.example', resolverFor('10.0.0.5')),
      /non-public address/,
    );
  });

  it('refuses a hostname that does not resolve at all', async () => {
    await assert.rejects(
      assertResolvablePublicHost('nx.example', resolverFor()),
      /did not resolve/,
    );
  });

  it('refuses a hostname whose *second* answer is private', async () => {
    // One public answer must not launder a second, private one: the socket could be given
    // either, so every answer has to clear the bar.
    await assert.rejects(
      assertResolvablePublicHost(
        'sneaky.example',
        resolverFor('93.184.216.34', '169.254.169.254'),
      ),
      /non-public address/,
    );
  });

  it('permits private destinations only under an explicit opt-in', async () => {
    await assert.doesNotReject(
      assertResolvablePublicHost('internal.svc', resolverFor('10.0.0.5'), {
        allowPrivateAddresses: true,
      }),
    );
    assert.doesNotThrow(() =>
      assertWebhookUrl('http://127.0.0.1:4999/hook', { allowPrivateAddresses: true }),
    );
  });
});