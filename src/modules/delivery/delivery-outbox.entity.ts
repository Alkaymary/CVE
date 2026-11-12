import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { WebhookSubscriptionEntity } from './webhook-subscription.entity';

export enum DeliveryStatus {
  /** Waiting for its turn, or waiting out a backoff. */
  PENDING = 'pending',
  /** Claimed by a worker and in flight. */
  DELIVERING = 'delivering',
  /** Acknowledged by the destination. Terminal. */
  DELIVERED = 'delivered',
  /** Give up: the retry budget is spent. Terminal. */
  DEAD = 'dead',
}

export enum DeliveryChannel {
  HttpWebhook = 'http-webhook',
  Email = 'email',
  Telegram = 'telegram',
}

/**
 * A durable delivery attempt. This table is the outbox.
 *
 * `DomainEvents` is in-memory, so it cannot answer "was this ever delivered?" — a
 * process that dies between committing an ingest and calling the webhook loses the
 * event with no trace, which is the same silent-loss failure ADR-0004 exists to prevent
 * for ingest runs. Writing the intent to the database first is what makes delivery
 * survive a crash and survive a restart.
 *
 * The queue is drained with `FOR UPDATE SKIP LOCKED` rather than a partial unique index,
 * deliberately. The ledger needed "one running row per source", so a unique index was the
 * right tool. Delivery needs the opposite: many independent messages processed
 * concurrently, by any number of instances. `SKIP LOCKED` lets each worker take a
 * different batch without blocking or colliding, so throughput scales with instances and
 * no message is ever handed to two workers at once.
 *
 * Delivery is at-least-once. A destination can receive a duplicate if a worker dies after
 * the remote accepted the request but before the local row was marked delivered. That is
 * why every payload carries a stable `deliveryId`: receivers are expected to de-duplicate
 * on it, which is strictly better than the alternative of losing the event outright.
 */
@Entity({ schema: 'public', name: 'delivery_outbox' })
@Index('delivery_outbox_claim_idx', ['status', 'nextAttemptAt', 'id'])
@Index('delivery_outbox_subscription_idx', ['subscriptionId', 'id'])
@Index('delivery_outbox_channel_idx', ['channel', 'id'])
export class DeliveryOutboxEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Stable identifier sent in the payload so a receiver can de-duplicate retries.
   * Assigned before the first attempt and never changed.
   */
  @Column({ type: 'uuid', name: 'delivery_id' })
  deliveryId: string;

  /** Domain occurrence shared by every subscription. Null only on legacy rows. */
  @Column({ type: 'uuid', name: 'event_id', nullable: true })
  eventId: string | null;

  @Column({ name: 'subscription_id', type: 'int' })
  subscriptionId: number;

  /** Selects the subscription table and transport for this message. */
  @Column({ type: 'text', default: DeliveryChannel.HttpWebhook })
  channel: DeliveryChannel;

  @Column({ type: 'text', name: 'event' })
  event: string;

  /** Contract version assigned when the message is queued, not when it is retried. */
  @Column({ type: 'int', name: 'schema_version', default: 1 })
  schemaVersion: number;

  @Column({ type: 'jsonb' })
  payload: Record<string, unknown>;

  /** Time the domain occurrence was recorded. Null only on legacy rows. */
  @Column({ name: 'occurred_at', type: 'timestamptz', nullable: true })
  occurredAt: Date | null;

  @Column({ type: 'enum', enum: DeliveryStatus, default: DeliveryStatus.PENDING })
  status: DeliveryStatus;

  /** Attempts made so far. Incremented at claim time, so a crash still counts. */
  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({ type: 'int', name: 'max_attempts', default: 8 })
  maxAttempts: number;

  /**
   * Earliest time this row may be claimed. Set from a backoff after a failure, and to
   * "now" on the first attempt.
   */
  @Column({ name: 'next_attempt_at', type: 'timestamptz' })
  nextAttemptAt: Date;

  @Column({ name: 'claimed_at', type: 'timestamptz', nullable: true })
  claimedAt: Date | null;

  /**
   * Refreshed by the worker while a delivery is in flight. A `delivering` row whose
   * heartbeat is older than the stale window belonged to a worker that died, and is
   * returned to `pending` on the next sweep rather than being stranded in flight forever.
   */
  @Column({ name: 'heartbeat_at', type: 'timestamptz', nullable: true })
  heartbeatAt: Date | null;

  @Column({ type: 'text', name: 'last_error', nullable: true })
  lastError: string | null;

  /**
   * HTTP status from the destination, when there was one.
   *
   * Nullable because a transport-level failure (DNS, refused connection, timeout) never
   * produces a status, and distinguishing "no status" from "status 0" is the difference
   * between a diagnosable log and a confusing one.
   */
  @Column({ type: 'int', name: 'response_status', nullable: true })
  responseStatus: number | null;

  @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
  deliveredAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  subscription?: WebhookSubscriptionEntity;
}