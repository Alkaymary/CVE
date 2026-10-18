import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Interval } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OutboxService } from './outbox.service';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
import type { DeliveryOutboxEntity } from './delivery-outbox.entity';
import type { DeliveryDestination } from './delivery-destination';
import { HttpWebhookDestination } from './http-webhook.destination';
import { signRequest } from './webhook-signing';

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
  ) {
    this.destinations.set(http.kind, http);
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
    const subscription = await this.subscriptions.findOne({ where: { id: row.subscriptionId } });
    if (!subscription || !subscription.active) {
      const reason = !subscription ? 'subscription deleted' : 'subscription inactive';
      // `disable()` sweeps the rows still queued for this subscription; `retire()` closes
      // out this one, which is in flight and therefore invisible to that sweep.
      await this.outbox.disable(row.subscriptionId, reason);
      await this.outbox.retire(row, `${reason} before delivery`);
      return;
    }

    const destination = this.destinations.get('http-webhook');
    if (!destination) {
      this.logger.error('No http-webhook destination registered; cannot deliver');
      return;
    }

    const body = JSON.stringify({
      deliveryId: row.deliveryId,
      event: row.event,
      attempt: row.attempts,
      sentAt: new Date().toISOString(),
      data: row.payload,
    });

    try {
      const result = await destination.deliver({
        url: subscription.url,
        event: row.event,
        body,
        signatureHeader: signRequest(subscription.secret, body).signature,
        deliveryId: row.deliveryId,
        attempt: row.attempts,
        timeoutMs: this.config.get<number>('delivery.timeoutMs') ?? 10_000,
        secret: subscription.secret,
      });

      if (result.ok) {
        await this.outbox.markDelivered(row, result);
        this.logger.log(
          `Delivered ${row.event} ${row.deliveryId} to sub #${row.subscriptionId} ` +
            `(${result.status}) on attempt ${row.attempts}`,
        );
      } else {
        const status = await this.outbox.markFailed(row, result);
        this.logger.warn(
          `Failed ${row.event} ${row.deliveryId} to sub #${row.subscriptionId} ` +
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