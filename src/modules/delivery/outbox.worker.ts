import { Injectable, Logger, OnModuleDestroy, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Interval } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OutboxService } from './outbox.service';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
import { EmailSubscriptionEntity } from './email-subscription.entity';
import { TelegramSubscriptionEntity } from './telegram-subscription.entity';
import { TelegramSecretBox } from './telegram-secret-box.service';
import { TelegramBotService } from './telegram-bot.service';
import { DeliveryChannel, type DeliveryOutboxEntity } from './delivery-outbox.entity';
import type { DeliveryDestination } from './delivery-destination';
import { EmailDestination } from './email.destination';
import { TelegramDestination } from './telegram.destination';
import { HttpWebhookDestination } from './http-webhook.destination';
import { signRequest } from './webhook-signing';
import { createWebhookEnvelope } from './webhook-events';

/**
 * Drains the outbox and hands each message to its transport.
 *
 * The worker owns *transport*, never *policy*: retry counts, backoff and disabling all
 * live in `OutboxService`. That split is what lets the same policy serve any destination.
 */
@Injectable()
export class OutboxWorker implements OnModuleDestroy {
  private readonly logger = new Logger(OutboxWorker.name);
  private readonly destinations = new Map<string, DeliveryDestination>();
  private running = false;
  private stopped = false;

  constructor(
    private readonly outbox: OutboxService,
    private readonly config: ConfigService,
    @InjectRepository(WebhookSubscriptionEntity)
    private readonly subscriptions: Repository<WebhookSubscriptionEntity>,
    http: HttpWebhookDestination,
    @Optional() @InjectRepository(EmailSubscriptionEntity)
    private readonly emailSubscriptions?: Repository<EmailSubscriptionEntity>,
    @Optional() email?: EmailDestination,
    @Optional() @InjectRepository(TelegramSubscriptionEntity)
    private readonly telegramSubscriptions?: Repository<TelegramSubscriptionEntity>,
    @Optional() telegram?: TelegramDestination,
    @Optional() private readonly telegramSecrets?: TelegramSecretBox,
    @Optional() private readonly telegramBots?: TelegramBotService,
  ) {
    this.destinations.set(http.kind, http);
    if (email) {
      this.destinations.set(email.kind, email);
    }
    if (telegram) {
      this.destinations.set(telegram.kind, telegram);
    }
  }

  /** Register another transport. Nothing built-in needs it yet; it is the extension point. */
  register(destination: DeliveryDestination): void {
    this.destinations.set(destination.kind, destination);
  }

  /** A slow tick reaps abandoned work first, so a dead worker's messages are not stranded. */
  @Interval('outbox-reap', 60_000)
  async reap(): Promise<void> {
    if (this.running) {
      return;
    }
    this.running = true;
    try {
      await this.outbox.reapStale();
    } catch (error) {
      this.logger.error(
        `Reaping failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.running = false;
    }
  }

  @Interval('outbox-poll', 5_000)
  async poll(): Promise<void> {
    if (this.running || this.stopped) {
      // Skip rather than queue. If a receiver is slow enough to outlast the interval,
      // piling up another batch would make the backlog worse, not better.
      return;
    }
    this.running = true;
    try {
      const batch = await this.outbox.claim();
      if (batch.length === 0) {
        return;
      }
      this.logger.debug(`Claimed ${batch.length} message(s)`);
      await Promise.all(batch.map((row) => this.deliver(row)));
    } catch (error) {
      this.logger.error(
        `Poll failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.running = false;
    }
  }

  private async deliver(row: DeliveryOutboxEntity): Promise<void> {
    const channel = row.channel ?? DeliveryChannel.HttpWebhook;
    const subscription = channel === DeliveryChannel.Email
      ? await this.emailSubscriptions?.findOne({ where: { id: row.subscriptionId } })
      : channel === DeliveryChannel.Telegram
        ? await this.telegramSubscriptions?.findOne({ where: { id: row.subscriptionId } })
        : await this.subscriptions.findOne({ where: { id: row.subscriptionId } });
    if (!subscription || !subscription.active) {
      const reason = !subscription ? 'subscription deleted' : 'subscription inactive';
      // `disable()` sweeps the rows still queued for this subscription; `retire()` closes
      // out this one, which is in flight and therefore invisible to that sweep.
      await this.outbox.disable(row.subscriptionId, reason, channel);
      await this.outbox.retire(row, `${reason} before delivery`);
      return;
    }

    const destination = this.destinations.get(channel);
    if (!destination) {
      this.logger.error(`No ${channel} destination registered; cannot deliver`);
      await this.outbox.markFailed(row, {
        ok: false,
        detail: `No ${channel} destination registered`,
        permanent: true,
      });
      return;
    }

    const body = JSON.stringify(createWebhookEnvelope(row));
    const webhook = channel === DeliveryChannel.HttpWebhook
      ? subscription as WebhookSubscriptionEntity
      : null;
    const email = channel === DeliveryChannel.Email
      ? subscription as EmailSubscriptionEntity
      : null;
    const telegram = channel === DeliveryChannel.Telegram
      ? subscription as TelegramSubscriptionEntity
      : null;

    try {
      const result = await destination.deliver({
        url: webhook?.url ?? '',
        event: row.event,
        body,
        signatureHeader: webhook ? signRequest(webhook.secret, body).signature : '',
        deliveryId: row.deliveryId,
        attempt: row.attempts,
        // The transport can differ per department (SMTP relay); the subscription is the
        // only place that knows which one owns this message.
        workspaceId: subscription.workspaceId ?? null,
        serverId: email?.serverId ?? null,
        timeoutMs: channel === DeliveryChannel.Email
          ? this.config.get<number>('email.timeoutMs') ?? 10_000
          : channel === DeliveryChannel.Telegram
            ? this.config.get<number>('telegram.timeoutMs') ?? 10_000
            : this.config.get<number>('delivery.timeoutMs') ?? 10_000,
        secret: telegram?.botId && this.telegramBots
          ? await this.telegramBots.getToken(telegram.botId)
          : telegram?.botTokenEncrypted && this.telegramSecrets
            ? this.telegramSecrets.decrypt(telegram.botTokenEncrypted)
            : webhook?.secret ?? '',
        recipients: email?.recipients,
        chatIds: telegram?.chatIds,
      });

      if (result.ok) {
        await this.outbox.markDelivered(row, result);
        this.logger.log(
          `Delivered ${row.event} ${row.deliveryId} to ${channel} sub #${row.subscriptionId} ` +
            `(${result.status ?? 'accepted'}) on attempt ${row.attempts}`,
        );
      } else {
        const status = await this.outbox.markFailed(row, result);
        this.logger.warn(
          `Failed ${row.event} ${row.deliveryId} to ${channel} sub #${row.subscriptionId} ` +
            `attempt ${row.attempts}: ${result.detail ?? result.status} -> ${status}`,
        );
      }
    } catch (error) {
      // The destination contract says it returns a result rather than throwing. This
      // catch exists so a programming error in a transport degrades one message instead
      // of escaping into the poll loop and stalling every other message in the batch.
      this.logger.error(
        `Transport threw for ${row.deliveryId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      await this.outbox.markFailed(row, { ok: false, detail: 'transport threw' });
    }
  }

  onModuleDestroy(): void {
    this.stopped = true;
  }
}
