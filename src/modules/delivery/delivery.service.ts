import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
import { INTEGRATION_TEST } from './delivery-destination';
import { DeliveryChannel } from './delivery-outbox.entity';
import { OutboxService } from './outbox.service';
import { generateSecret } from './webhook-signing';
import {
  DEFAULT_URL_POLICY,
  WEBHOOK_URL_POLICY,
  WebhookUrlError,
  assertWebhookUrl,
  type UrlPolicy,
} from './webhook-url';
import { CORPUS_CHANGED, DomainEvents } from '../../core/events/domain-events';
import { RESOURCE_CRUD_EVENTS } from '../../core/events/resource-events';
import { OPERATIONAL_EVENTS } from '../../core/events/operational-events';
import { normalizeSubscriptionEvents } from './webhook-events';
import { normalizeSeverities } from './severity-filter';

export interface CreateSubscriptionInput {
  name: string;
  url: string;
  events?: string[];
  /** Advisory severities to accept; empty means every severity. */
  severities?: string[];
  /** Omit for a platform-wide channel; set to scope it to one department. */
  workspaceId?: number | null;
}

export interface CreatedSubscription {
  subscription: Omit<WebhookSubscriptionEntity, 'secret'>;
  /** Returned once, at creation. No endpoint ever reads it back. */
  secret: string;
}

/**
 * Subscription lifecycle, and the bridge from in-memory events to the durable outbox.
 *
 * Registering a subscription is the entire integration story: no per-vendor code, no
 * release, no restart. That is the point of this module being generic rather than a
 * Tenable adapter.
 */
@Injectable()
export class DeliveryService implements OnModuleInit {
  private readonly logger = new Logger(DeliveryService.name);

  constructor(
    @InjectRepository(WebhookSubscriptionEntity)
    private readonly repo: Repository<WebhookSubscriptionEntity>,
    private readonly outbox: OutboxService,
    private readonly events: DomainEvents,
    @Optional() @Inject(WEBHOOK_URL_POLICY) private readonly urlPolicy: UrlPolicy = DEFAULT_URL_POLICY,
  ) {
    if (this.urlPolicy.allowPrivateAddresses) {
      // Loud, because the setting disables the only thing standing between a subscription
      // and the cloud metadata endpoint or an internal database.
      this.logger.warn(
        'DELIVERY_ALLOW_PRIVATE_ADDRESSES is enabled: webhook destinations may resolve to ' +
          'private, loopback or link-local addresses. Do not run this in production.',
      );
    }
  }

  /**
   * Mirror `corpus.changed` into the outbox, inside the ingest transaction.
   *
   * This is what makes the event survive the process. `DomainEvents` stays an
   * in-memory bus for live listeners, but this subscription is *durable*: it runs
   * against the same `EntityManager` as the corpus write, so the rows describing the
   * change and the rows announcing it commit or roll back together.
   *
   * The window this closes was real: `upsert()` committed CVEs, then the process died
   * before `enqueue()` landed, and nothing ever retried — `emit()` swallows handler
   * errors on purpose, so the failure was logged at best. The corpus had moved and no
   * integration would ever hear about it. Now an `enqueue()` failure rolls back the
   * ingest instead, which is the correct trade: the database is already going down if
   * this write fails, so there is no committed state left to protect.
   *
   * Live listeners (asset re-matching) still go through `emit()` afterwards and still
   * swallow their errors — see ADR-0006.
   */
  onModuleInit(): void {
    this.events.onDurable(CORPUS_CHANGED, async (payload, manager) => {
      await this.outbox.enqueue(
        CORPUS_CHANGED,
        payload as unknown as Record<string, unknown>,
        manager,
      );
    });
    for (const event of [...RESOURCE_CRUD_EVENTS, ...OPERATIONAL_EVENTS]) {
      this.events.onDurable(event, async (payload: Record<string, unknown>, manager) => {
        await this.outbox.enqueue(event, payload, manager);
      });
    }
    this.logger.log('corpus, resource and operational events bridged to the durable delivery outbox');
  }

  async create(input: CreateSubscriptionInput): Promise<CreatedSubscription> {
    this.assertValidUrl(input.url);
    if (!input.name?.trim()) {
      throw new BadRequestException('name is required');
    }
    const secret = generateSecret();
    const saved = await this.repo.save(
      this.repo.create({
        name: input.name.trim(),
        url: input.url,
        secret,
        events: normalizeSubscriptionEvents(input.events),
        severities: normalizeSeverities(input.severities),
        workspaceId: input.workspaceId ?? null,
        active: true,
        consecutiveFailures: 0,
        disabledAt: null,
        disabledReason: null,
      }),
    );
    this.logger.log(`Registered webhook subscription #${saved.id} for ${saved.url}`);
    return { subscription: this.redact(saved), secret };
  }

  list(workspaceId?: number): Promise<Array<Omit<WebhookSubscriptionEntity, 'secret'>>> {
    const scope = workspaceId === undefined ? IsNull() : workspaceId;
    return this.repo
      .find({ where: { workspaceId: scope }, order: { id: 'DESC' } })
      .then((rows) => rows.map((row) => this.redact(row)));
  }

  async get(id: number, workspaceId?: number): Promise<Omit<WebhookSubscriptionEntity, 'secret'>> {
    return this.redact(await this.mustFind(id, workspaceId));
  }

  async update(
    id: number,
    input: Partial<CreateSubscriptionInput>,
    workspaceId?: number,
  ): Promise<Omit<WebhookSubscriptionEntity, 'secret'>> {
    const row = await this.mustFind(id, workspaceId);
    if (input.name !== undefined) {
      const name = input.name.trim();
      if (!name) throw new BadRequestException('name is required');
      row.name = name;
    }
    if (input.url !== undefined) {
      this.assertValidUrl(input.url);
      row.url = input.url;
    }
    if (input.events !== undefined) {
      row.events = normalizeSubscriptionEvents(input.events);
    }
    if (input.severities !== undefined) {
      row.severities = normalizeSeverities(input.severities);
    }
    return this.redact(await this.repo.save(row));
  }

  async rotateSecret(id: number, workspaceId?: number): Promise<CreatedSubscription> {
    const row = await this.mustFind(id, workspaceId);
    row.secret = generateSecret();
    const saved = await this.repo.save(row);
    return { subscription: this.redact(saved), secret: saved.secret };
  }

  async test(id: number, workspaceId?: number): Promise<{ queued: boolean; deliveryId: string }> {
    const row = await this.mustFind(id, workspaceId);
    if (!row.active) {
      throw new BadRequestException('enable the subscription before sending a test');
    }
    const deliveryId = await this.outbox.enqueueTarget(
      DeliveryChannel.HttpWebhook,
      id,
      INTEGRATION_TEST,
      { test: true, requestedAt: new Date().toISOString() },
    );
    return { queued: true, deliveryId };
  }

  async setActive(
    id: number,
    active: boolean,
    workspaceId?: number,
  ): Promise<Omit<WebhookSubscriptionEntity, 'secret'>> {
    const row = await this.mustFind(id, workspaceId);
    if (!active) {
      await this.outbox.disable(id, 'operator disabled');
      return this.redact(await this.mustFind(id, workspaceId));
    }
    // Re-enabling is also a re-arm: the consecutive-failure counter is what keeps a
    // recovered endpoint from being disabled again on its first hiccup.
    row.active = true;
    row.consecutiveFailures = 0;
    row.disabledAt = null;
    row.disabledReason = null;
    return this.redact(await this.repo.save(row));
  }

  async remove(id: number, workspaceId?: number): Promise<{ deleted: boolean }> {
    await this.mustFind(id, workspaceId);
    await this.outbox.disable(id, 'subscription deleted');
    const result = await this.repo.delete({ id });
    if (!result.affected) {
      throw new NotFoundException(`subscription #${id} not found`);
    }
    return { deleted: true };
  }

  private async mustFind(id: number, workspaceId?: number): Promise<WebhookSubscriptionEntity> {
    const row = await this.repo.findOne({
      where: workspaceId === undefined ? { id } : { id, workspaceId },
    });
    if (!row) {
      throw new NotFoundException(`subscription #${id} not found`);
    }
    return row;
  }

  /** A secret served by an API is a secret in logs, screenshots and proxies. */
  private redact(row: WebhookSubscriptionEntity): Omit<WebhookSubscriptionEntity, 'secret'> {
    const { secret: _withheld, ...safe } = row;
    return safe;
  }

  /**
   * Validate the destination URL.
   *
   * The scheme check is not pedantry: the worker performs a real POST carrying a signed
   * payload, so accepting `file://` would turn a configuration mistake into a local-file
   * read. The address checks exist for the same reason — an unchecked URL makes this
   * endpoint a way to make the *service* issue requests to hosts the caller cannot reach,
   * including cloud metadata and its own database.
   */
  private assertValidUrl(raw: string): void {
    try {
      assertWebhookUrl(raw, this.urlPolicy);
    } catch (error) {
      throw new BadRequestException(
        error instanceof WebhookUrlError ? error.message : `invalid url: ${raw}`,
      );
    }
  }
}
