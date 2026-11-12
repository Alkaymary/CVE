import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, LessThanOrEqual, Repository } from 'typeorm';
import { DeliveryChannel, DeliveryOutboxEntity, DeliveryStatus } from './delivery-outbox.entity';
import { EmailSubscriptionEntity } from './email-subscription.entity';
import { TelegramSubscriptionEntity } from './telegram-subscription.entity';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
import type { DeliveryResult } from './delivery-destination';
import { webhookEventSchemaVersion } from './webhook-events';
import { currentTenant } from '../../core/tenancy/tenant-context';
import { severityMatches } from './severity-filter';
import { WorkspaceExtensionPolicyService } from '../workspace-settings/workspace-extension-policy.service';
import { EntitlementsService } from '../billing/entitlements.service';

interface OutboxEventIdentity {
  eventId: string;
  occurredAt: Date;
  schemaVersion: number;
}

export interface OutboxOptions {
  batchSize: number;
  maxAttempts: number;
  baseBackoffMs: number;
  maxBackoffMs: number;
  /** Disable a subscription after this many consecutive failed deliveries. */
  disableAfterFailures: number;
  /** A `delivering` row idle for longer than this belonged to a dead worker. */
  staleMs: number;
  timeoutMs: number;
  /** Payload and error text are truncated to this before being stored. */
  maxTextLength: number;
}

export const OUTBOX_OPTIONS = Symbol('OUTBOX_OPTIONS');

export function telegramAssetScopeMatches(
  subscription: { assetIds?: unknown },
  payload: Record<string, unknown>,
): boolean {
  const ids = subscription.assetIds;
  if (!Array.isArray(ids) || ids.length === 0) return true;
  const assetId = payload.assetId;
  return Number.isSafeInteger(assetId) && ids.includes(assetId as number);
}

/**
 * Exponential backoff, honouring a receiver-supplied hint.
 *
 * A `Retry-After` from the destination wins over our own curve, because it knows why it
 * is refusing and roughly when that will change. It is still clamped: a receiver claiming
 * "retry in a week" must not park a message for a week and starve everything behind it.
 *
 * Jitter is not decoration. Every message that failed together would otherwise retry
 * together, forever, against an endpoint that is already struggling — turning one outage
 * into a sustained self-inflicted load. `random` is a parameter so tests can pin it.
 */
export function backoffMs(
  attempt: number,
  options: Pick<OutboxOptions, 'baseBackoffMs' | 'maxBackoffMs'>,
  retryAfterMs: number | null | undefined = null,
  random: () => number = Math.random,
): number {
  if (retryAfterMs !== null && retryAfterMs !== undefined && retryAfterMs >= 0) {
    return Math.min(retryAfterMs, options.maxBackoffMs);
  }
  const exponential = options.baseBackoffMs * 2 ** Math.max(attempt - 1, 0);
  const capped = Math.min(exponential, options.maxBackoffMs);
  // Full jitter across the upper half of the window: enough spread to break up a
  // synchronised retry storm, while keeping the configured floor as the minimum wait.
  return Math.round(capped / 2 + random() * (capped / 2));
}

/**
 * Durable, at-least-once delivery for integration events.
 *
 * Writes the intent to deliver into the same database as the state it describes, then
 * delivers it asynchronously. The alternative — call the webhook inline from the ingest
 * path — has two failures this design exists to prevent: a slow or unavailable receiver
 * would sit inside the ingest transaction, and a process crash mid-call would lose the
 * event with nothing to retry from. Neither leaves a trace, which is the same class of
 * silent loss ADR-0004 fixed for ingest runs.
 *
 * The queue is drained with `FOR UPDATE SKIP LOCKED`, so multiple instances each take a
 * different batch without blocking each other and no message is claimed twice.
 */
@Injectable()
export class OutboxService {
  private readonly logger = new Logger(OutboxService.name);
  private readonly options: OutboxOptions;

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(DeliveryOutboxEntity)
    private readonly repo: Repository<DeliveryOutboxEntity>,
    @InjectRepository(WebhookSubscriptionEntity)
    private readonly subscriptions: Repository<WebhookSubscriptionEntity>,
    private readonly dataSource: DataSource,
    @Optional() @Inject(OUTBOX_OPTIONS) overrides?: Partial<OutboxOptions>,
    @Optional() @InjectRepository(EmailSubscriptionEntity)
    private readonly emailSubscriptions?: Repository<EmailSubscriptionEntity>,
    @Optional() @InjectRepository(TelegramSubscriptionEntity)
    private readonly telegramSubscriptions?: Repository<TelegramSubscriptionEntity>,
    @Optional() private readonly extensionPolicy?: WorkspaceExtensionPolicyService,
    @Optional() private readonly entitlements?: EntitlementsService,
  ) {
    this.options = {
      batchSize: config.get<number>('delivery.batchSize') ?? 20,
      maxAttempts: config.get<number>('delivery.maxAttempts') ?? 8,
      baseBackoffMs: config.get<number>('delivery.baseBackoffMs') ?? 30_000,
      maxBackoffMs: config.get<number>('delivery.maxBackoffMs') ?? 3_600_000,
      disableAfterFailures: config.get<number>('delivery.disableAfterFailures') ?? 20,
      staleMs: Math.max(config.get<number>('delivery.staleMinutes') ?? 15, 1) * 60_000,
      timeoutMs: config.get<number>('delivery.timeoutMs') ?? 10_000,
      maxTextLength: config.get<number>('delivery.maxTextLength') ?? 1_000,
      ...overrides,
    };
  }

  /**
   * Record an intent to deliver, one row per interested subscription.
   *
   * Returns the number of rows written. Zero is a normal outcome — an event with no
   * subscribers is not an error, and it must not fail the caller that published it.
   *
   * Pass `manager` when the caller is already inside a transaction. The subscription
   * read and the row inserts then join it, which is what makes the outbox row commit
   * or roll back together with the corpus rows that triggered it; without a manager
   * this opens its own connection and leaves the loss window the outbox exists to
   * close.
   */
  async enqueue(
    event: string,
    payload: Record<string, unknown>,
    manager?: EntityManager,
  ): Promise<number> {
    const subscriptions = manager ? manager.getRepository(WebhookSubscriptionEntity) : this.subscriptions;
    const emailSubscriptions = this.emailSubscriptions
      ? (manager ? manager.getRepository(EmailSubscriptionEntity) : this.emailSubscriptions)
      : undefined;
    const telegramSubscriptions = this.telegramSubscriptions
      ? (manager ? manager.getRepository(TelegramSubscriptionEntity) : this.telegramSubscriptions)
      : undefined;
    const outbox = manager ? manager.getRepository(DeliveryOutboxEntity) : this.repo;

    const [webhookTargets, emailTargets, telegramTargets] = await Promise.all([
      subscriptions.find({ where: { active: true } }),
      emailSubscriptions
        ? emailSubscriptions.find({ where: { active: true } })
        : Promise.resolve([]),
      telegramSubscriptions
        ? telegramSubscriptions.find({ where: { active: true } })
        : Promise.resolve([]),
    ]);
    const interested = (subscription: { events: string[] }): boolean =>
      !Array.isArray(subscription.events) ||
      subscription.events.length === 0 ||
      subscription.events.includes(event);
    // Department channels only hear their own department (ADR-0017). A channel with
    // no department is the platform-wide kind and keeps receiving everything, which is
    // why existing subscriptions are not re-routed by the migration.
    const workspaceId = currentTenant()?.workspaceId ?? null;
    const inScope = (subscription: { workspaceId?: number | null }): boolean =>
      subscription.workspaceId === null ||
      subscription.workspaceId === undefined ||
      subscription.workspaceId === workspaceId;
    const passes = (subscription: { events: string[]; workspaceId?: number | null; severities?: string[] }): boolean =>
      inScope(subscription) && interested(subscription) && severityMatches(subscription.severities, payload);
    const candidates = [
      ...webhookTargets.filter((subscription) => passes(subscription)).map((subscription) => ({
        channel: DeliveryChannel.HttpWebhook,
        subscription,
      })),
      ...emailTargets.filter((subscription) => passes(subscription)).map((subscription) => ({
        channel: DeliveryChannel.Email,
        subscription,
      })),
      ...telegramTargets.filter((subscription) => passes(subscription) && telegramAssetScopeMatches(subscription, payload)).map((subscription) => ({
        channel: DeliveryChannel.Telegram,
        subscription,
      })),
    ];
    const targets = await this.filterByExtensionPolicy(candidates);
    if (targets.length === 0) {
      return 0;
    }

    // Email sends are metered per department; refuse before writing anything so the
    // caller's transaction rolls back instead of silently queueing over quota.
    if (this.entitlements) {
      const emailByWorkspace = new Map<number, number>();
      for (const target of targets) {
        if (target.channel !== DeliveryChannel.Email) continue;
        const workspaceId = target.subscription.workspaceId;
        if (workspaceId === null || workspaceId === undefined) continue;
        emailByWorkspace.set(workspaceId, (emailByWorkspace.get(workspaceId) ?? 0) + 1);
      }
      for (const [workspaceId, count] of emailByWorkspace) {
        await this.entitlements.assert(workspaceId, 'emailSends', count);
      }
    }

    const identity = this.newEventIdentity(event);
    const rows = targets.map(({ channel, subscription }) =>
      outbox.create(this.newMessage(channel, subscription.id, event, payload, identity)),
    );
    await outbox.save(rows);
    this.logger.log(`Queued "${event}" for ${rows.length} subscription(s)`);
    return rows.length;
  }

  /** Queue a targeted integration test, bypassing the subscription's event filter. */
  async enqueueTarget(
    channel: DeliveryChannel,
    subscriptionId: number,
    event: string,
    payload: Record<string, unknown>,
  ): Promise<string> {
    const row = this.repo.create(
      this.newMessage(channel, subscriptionId, event, payload, this.newEventIdentity(event)),
    );
    await this.repo.save(row);
    this.logger.log(`Queued "${event}" for ${channel} subscription #${subscriptionId}`);
    return row.deliveryId;
  }

  /**
   * Take up to `limit` due messages, marking them in flight.
   *
   * `SKIP LOCKED` is what makes this safe to run on several instances at once: a worker
   * skips rows another worker has locked instead of blocking behind them, so two workers
   * never receive the same row and never wait on each other.
   */
  async claim(limit = this.options.batchSize): Promise<DeliveryOutboxEntity[]> {
    return this.dataSource.transaction(async (manager) => {
      // Select first, then update, then re-read. Doing it in one `UPDATE ... RETURNING`
      // statement looks tidier but is not: TypeORM's PostgresQueryRunner hands back
      // `[rows, rowCount]` for any UPDATE rather than the rows themselves, so a
      // hand-written mapper would have to unpick a tuple *and* still translate snake_case
      // columns and timestamptz strings. Letting TypeORM issue a mapped `find` means the
      // rows that come back are real entities.
      const picked = await manager
        .createQueryBuilder(DeliveryOutboxEntity, 'o')
        .select('o.id')
        .where('o.status = :status', { status: DeliveryStatus.PENDING })
        .andWhere('o.next_attempt_at <= now()')
        .orderBy('o.next_attempt_at', 'ASC')
        .addOrderBy('o.id', 'ASC')
        // The lock is what makes the batch private to this worker. `skip_locked` makes it
        // non-blocking: a worker skips rows another already holds instead of queueing
        // behind them, so instances scale out without contending and no row is ever
        // handed to two workers.
        .setLock('pessimistic_write')
        .setOnLocked('skip_locked')
        .limit(limit)
        .getMany();

      if (picked.length === 0) {
        return [];
      }

      const ids = picked.map((row) => row.id);
      await manager.update(
        DeliveryOutboxEntity,
        { id: In(ids) },
        {
          status: DeliveryStatus.DELIVERING,
          claimedAt: () => 'now()',
          heartbeatAt: () => 'now()',
          // Counted here, while the row is in flight, so a worker that dies mid-attempt
          // still burns the attempt rather than retrying it for free.
          attempts: () => '"attempts" + 1',
        },
      );

      return manager.find(DeliveryOutboxEntity, { where: { id: In(ids) }, order: { id: 'ASC' } });
    });
  }

  /**
   * Return in-flight rows whose worker died back to the queue.
   *
   * A crashed worker leaves rows in `delivering`; without this they are stranded
   * forever, because nothing else is allowed to claim a `delivering` row. The attempt
   * already counted, so a repeatedly crashing message degrades toward `dead` instead of
   * being retried for free.
   */
  async reapStale(): Promise<number> {
    const cutoff = new Date(Date.now() - this.options.staleMs);
    const result = await this.repo.update(
      { status: DeliveryStatus.DELIVERING, heartbeatAt: LessThanOrEqual(cutoff) },
      { status: DeliveryStatus.PENDING, claimedAt: null, heartbeatAt: null },
    );
    const affected = result.affected ?? 0;
    if (affected > 0) {
      this.logger.warn(`Requeued ${affected} delivery attempt(s) abandoned by a dead worker`);
    }
    return affected;
  }

  /** Mark an attempt delivered. Terminal. */
  async markDelivered(row: DeliveryOutboxEntity, result: DeliveryResult): Promise<void> {
    await this.repo.update(
      { id: row.id, status: DeliveryStatus.DELIVERING },
      {
        status: DeliveryStatus.DELIVERED,
        deliveredAt: new Date(),
        heartbeatAt: new Date(),
        responseStatus: result.status ?? null,
        lastError: null,
      },
    );
    if (row.channel === DeliveryChannel.Email) {
      await this.emailSubscriptions?.update({ id: row.subscriptionId }, { consecutiveFailures: 0 });
    } else if (row.channel === DeliveryChannel.Telegram) {
      await this.telegramSubscriptions?.update({ id: row.subscriptionId }, { consecutiveFailures: 0 });
    } else {
      await this.subscriptions.update({ id: row.subscriptionId }, { consecutiveFailures: 0 });
    }
  }

  /**
   * Record a failed attempt: schedule a retry, or give up when retrying cannot help.
   *
   * A destination can report a failure as `permanent` — a 4xx that is not a throttle, or a
   * URL that violates the outbound policy. Resending the identical bytes cannot change the
   * answer, so the message is retired on the spot instead of consuming its attempt budget
   * and, worse, counting against the subscription's consecutive-failure budget. One bad
   * message must not be able to disable a healthy endpoint.
   *
   * Otherwise decides whether the subscription itself should be disabled. A subscription is
   * disabled on *consecutive* failures rather than total ones, so a receiver that is
   * intermittently flaky keeps working while one that has been gone for a while stops
   * consuming the queue.
   */
  async markFailed(
    row: DeliveryOutboxEntity,
    result: DeliveryResult,
    retryAfterMs?: number | null,
  ): Promise<DeliveryStatus> {
    const permanent = result.permanent === true;
    const exhausted = permanent || row.attempts >= row.maxAttempts;
    const status = exhausted ? DeliveryStatus.DEAD : DeliveryStatus.PENDING;
    const wait =
      exhausted
        ? null
        : backoffMs(row.attempts, this.options, retryAfterMs ?? result.retryAfterMs);

    await this.repo.update(
      { id: row.id, status: DeliveryStatus.DELIVERING },
      {
        status,
        nextAttemptAt: wait === null ? row.nextAttemptAt : new Date(Date.now() + wait),
        // A heartbeat means "a worker is on this right now". Once the row is terminal that
        // is false, and leaving the timestamp behind makes a dead message look in-flight in
        // the delivery history. `retire()` clears both markers for the same reason.
        heartbeatAt: exhausted ? null : new Date(),
        claimedAt: null,
        responseStatus: result.status ?? null,
        lastError: this.truncate(result.detail ?? `HTTP ${result.status ?? 'error'}`),
      },
    );

    if (exhausted) {
      this.logger.warn(
        permanent
          ? `Delivery ${row.deliveryId} to subscription #${row.subscriptionId} rejected permanently ` +
              `after ${row.attempts} attempt(s): ${result.detail ?? result.status ?? 'no detail'}`
          : `Delivery ${row.deliveryId} to subscription #${row.subscriptionId} gave up after ` +
              `${row.attempts} attempts`,
      );
      return status;
    }

    const channel = row.channel ?? DeliveryChannel.HttpWebhook;
    const failures = await this.bumpFailures(row.subscriptionId, channel);
    if (failures >= this.options.disableAfterFailures) {
      await this.disable(row.subscriptionId, `${failures} consecutive failed deliveries`, channel);
    }
    return status;
  }

  /**
   * Close out one in-flight message that can never be delivered.
   *
   * Called by the worker for the row it has already claimed, when the subscription it
   * belongs to turns out to be gone. It must be terminal: nothing else will ever claim a
   * `delivering` row, so leaving it in flight would strand it until the stale reaper moved
   * it back to `pending`, and the worker would then hand it straight back — an attempt
   * burned every reaper window, forever, with no terminal state to show for it.
   *
   * `disable()` cannot do this job itself. It only closes `pending` rows, and by the time
   * the worker discovers the subscription is inactive the row is `delivering`. Retiring
   * `delivering` rows from there would instead race the in-flight request: a delivery that
   * then succeeded would find its row already dead, and `markDelivered`'s guard on
   * `delivering` would silently discard a real success.
   */
  async retire(row: DeliveryOutboxEntity, reason: string): Promise<void> {
    const result = await this.repo.update(
      { id: row.id, status: DeliveryStatus.DELIVERING },
      {
        status: DeliveryStatus.DEAD,
        lastError: this.truncate(reason),
        claimedAt: null,
        heartbeatAt: null,
      },
    );
    if ((result.affected ?? 0) > 0) {
      this.logger.warn(
        `Delivery ${row.deliveryId} to subscription #${row.subscriptionId} retired: ${reason}`,
      );
    }
  }

  /**
   * Stop a subscription and retire its undelivered messages.
   *
   * The queued rows are closed out rather than left pending, otherwise a subscription
   * disabled for a month would still hold its messages when it was re-enabled, and the
   * receiver would get a burst of stale events it never wanted.
   *
   * This sweeps `pending` rows only; the in-flight row belongs to `retire()`, which the
   * worker calls for the specific message it holds.
   */
  async disable(
    subscriptionId: number,
    reason: string,
    channel: DeliveryChannel = DeliveryChannel.HttpWebhook,
  ): Promise<void> {
    const patch = {
      active: false,
      disabledAt: new Date(),
      disabledReason: reason.slice(0, this.options.maxTextLength),
    };
    if (channel === DeliveryChannel.Email) {
      await this.emailSubscriptions?.update({ id: subscriptionId }, patch);
    } else if (channel === DeliveryChannel.Telegram) {
      await this.telegramSubscriptions?.update({ id: subscriptionId }, patch);
    } else {
      await this.subscriptions.update({ id: subscriptionId }, patch);
    }
    const result = await this.repo.update(
      { subscriptionId, channel, status: DeliveryStatus.PENDING },
      { status: DeliveryStatus.DEAD, lastError: `subscription disabled: ${reason}` },
    );
    this.logger.warn(
      `Subscription #${subscriptionId} disabled (${reason}); retired ${
        result.affected ?? 0
      } queued message(s)`,
    );
  }

  /** Counters for an operator view and for health checks. */
  async stats(channel?: DeliveryChannel): Promise<Record<DeliveryStatus, number> & { total: number }> {
    const query = this.repo
      .createQueryBuilder('d')
      .select('d.status', 'status')
      .addSelect('COUNT(*)::int', 'count')
      .groupBy('d.status');
    if (channel) {
      query.where('d.channel = :channel', { channel });
    }
    const rows = await query.getRawMany<{ status: DeliveryStatus; count: number }>();

    const out = {
      total: 0,
      [DeliveryStatus.PENDING]: 0,
      [DeliveryStatus.DELIVERING]: 0,
      [DeliveryStatus.DELIVERED]: 0,
      [DeliveryStatus.DEAD]: 0,
    } as Record<DeliveryStatus, number> & { total: number };
    for (const row of rows) {
      out[row.status] = Number(row.count);
      out.total += Number(row.count);
    }
    return out;
  }

  /** Newest first, optionally narrowed to one subscription. */
  history(
    subscriptionId?: number,
    limit?: number,
    channel?: DeliveryChannel,
  ): Promise<DeliveryOutboxEntity[]> {
    const take = Math.min(Math.max(limit ?? 50, 1), 200);
    return this.repo.find({
      where: {
        ...(subscriptionId ? { subscriptionId } : {}),
        ...(channel ? { channel } : {}),
      },
      order: { id: 'DESC' },
      take,
    });
  }

  /** Put a dead message back in the queue, for an operator-forced retry. */
  async retryNow(deliveryId: string): Promise<boolean> {
    const result = await this.repo.update(
      { deliveryId, status: DeliveryStatus.DEAD },
      {
        status: DeliveryStatus.PENDING,
        attempts: 0,
        nextAttemptAt: new Date(),
        claimedAt: null,
        heartbeatAt: null,
        lastError: null,
      },
    );
    return (result.affected ?? 0) > 0;
  }

  /**
   * ADR-0031: a disabled department capability skips enqueue without deleting channels.
   * Platform channels (`workspace_id` null) are never gated by department policy.
   */
  private async filterByExtensionPolicy<
    T extends { channel: DeliveryChannel; subscription: { workspaceId?: number | null } },
  >(targets: T[]): Promise<T[]> {
    if (!this.extensionPolicy || targets.length === 0) return targets;
    const workspaceIds = [
      ...new Set(
        targets
          .map((target) => target.subscription.workspaceId)
          .filter((id): id is number => Number.isSafeInteger(id)),
      ),
    ];
    if (!workspaceIds.length) return targets;
    const views = new Map(
      await Promise.all(
        workspaceIds.map(async (workspaceId) => {
          const view = await this.extensionPolicy!.view(workspaceId);
          return [workspaceId, view] as const;
        }),
      ),
    );
    return targets.filter(({ channel, subscription }) => {
      const workspaceId = subscription.workspaceId;
      if (workspaceId == null) return true;
      const view = views.get(workspaceId);
      if (!view) return true;
      if (channel === DeliveryChannel.HttpWebhook) return view.allowWebhook;
      if (channel === DeliveryChannel.Email) return view.allowEmail;
      if (channel === DeliveryChannel.Telegram) return view.allowTelegram;
      return true;
    });
  }

  private newEventIdentity(event: string): OutboxEventIdentity {
    return {
      eventId: randomUUID(),
      occurredAt: new Date(),
      schemaVersion: webhookEventSchemaVersion(event),
    };
  }

  private newMessage(
    channel: DeliveryChannel,
    subscriptionId: number,
    event: string,
    payload: Record<string, unknown>,
    identity: OutboxEventIdentity,
  ): Partial<DeliveryOutboxEntity> {
    return {
      deliveryId: randomUUID(),
      ...identity,
      subscriptionId,
      channel,
      event,
      payload,
      status: DeliveryStatus.PENDING,
      attempts: 0,
      maxAttempts: this.options.maxAttempts,
      nextAttemptAt: new Date(),
      claimedAt: null,
      heartbeatAt: null,
      lastError: null,
      responseStatus: null,
      deliveredAt: null,
    };
  }

  private async bumpFailures(subscriptionId: number, channel: DeliveryChannel): Promise<number> {
    if (channel === DeliveryChannel.Email) {
      if (!this.emailSubscriptions) return 0;
      await this.emailSubscriptions.increment({ id: subscriptionId }, 'consecutiveFailures', 1);
      const row = await this.emailSubscriptions.findOne({ where: { id: subscriptionId } });
      return row?.consecutiveFailures ?? 0;
    }
    if (channel === DeliveryChannel.Telegram) {
      if (!this.telegramSubscriptions) return 0;
      await this.telegramSubscriptions.increment({ id: subscriptionId }, 'consecutiveFailures', 1);
      const row = await this.telegramSubscriptions.findOne({ where: { id: subscriptionId } });
      return row?.consecutiveFailures ?? 0;
    }
    await this.subscriptions.increment({ id: subscriptionId }, 'consecutiveFailures', 1);
    const row = await this.subscriptions.findOne({ where: { id: subscriptionId } });
    return row?.consecutiveFailures ?? 0;
  }

  private truncate(text: string): string {
    return text.length > this.options.maxTextLength
      ? `${text.slice(0, this.options.maxTextLength)}…`
      : text;
  }
}
