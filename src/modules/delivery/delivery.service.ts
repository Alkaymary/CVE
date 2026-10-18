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
import { Repository } from 'typeorm';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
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

export interface CreateSubscriptionInput {
  name: string;
  url: string;
  events?: string[];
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
    this.logger.log('corpus.changed bridged to the delivery outbox inside the ingest transaction');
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
        events: (input.events ?? []).map((event) => event.trim()).filter(Boolean),
        active: true,
        consecutiveFailures: 0,
        disabledAt: null,
        disabledReason: null,
      }),
    );
    this.logger.log(`Registered webhook subscription #${saved.id} for ${saved.url}`);
    return { subscription: this.redact(saved), secret };
  }

  list(): Promise<Array<Omit<WebhookSubscriptionEntity, 'secret'>>> {
    return this.repo
      .find({ order: { id: 'DESC' } })
      .then((rows) => rows.map((row) => this.redact(row)));
  }

  async get(id: number): Promise<Omit<WebhookSubscriptionEntity, 'secret'>> {
    return this.redact(await this.mustFind(id));
  }

  async setActive(id: number, active: boolean): Promise<Omit<WebhookSubscriptionEntity, 'secret'>> {
    const row = await this.mustFind(id);
    row.active = active;
    if (active) {
      // Re-enabling is also a re-arm: the consecutive-failure counter is what keeps a
      // recovered endpoint from being disabled again on its first hiccup.
      row.consecutiveFailures = 0;
      row.disabledAt = null;
      row.disabledReason = null;
    }
    return this.redact(await this.repo.save(row));
  }

  async remove(id: number): Promise<{ deleted: boolean }> {
    const result = await this.repo.delete({ id });
    if (!result.affected) {
      throw new NotFoundException(`subscription #${id} not found`);
    }
    return { deleted: true };
  }

  private async mustFind(id: number): Promise<WebhookSubscriptionEntity> {
    const row = await this.repo.findOne({ where: { id } });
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