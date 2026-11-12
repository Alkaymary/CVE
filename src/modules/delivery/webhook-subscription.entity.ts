import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * A registered external endpoint that wants to be told when something happens.
 *
 * This is the deliberate opposite of a vendor integration. A built-in Tenable or
 * Splunk adapter would answer one question for one customer and be dead weight for
 * every other integration, so subscriptions are generic instead: a URL, a secret, and
 * the set of events it cares about. Adding a system is a row, not a release.
 *
 * The secret is what makes a subscription trustworthy. It is generated here, stored so
 * the signature can be recomputed on every attempt, and never returned by any endpoint
 * after creation, because a secret served by an API is a secret in logs and screenshots.
 */
@Entity({ schema: 'public', name: 'webhook_subscriptions' })
export class WebhookSubscriptionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Owning department (ADR-0017). Null is a platform-wide channel that keeps
   * receiving every event, including corpus and operational ones.
   */
  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  /** Operator-facing label, so a list of endpoints is identifiable. */
  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text' })
  url: string;

  /**
   * HMAC-SHA256 key for request signing. Returned exactly once, by the create call.
   */
  @Column({ type: 'text', name: 'secret' })
  secret: string;

  /**
   * Events this subscription wants. Empty means "everything currently emitted", which is
   * the useful default: a subscriber should not have to know our event names in advance,
   * and must not silently stop receiving because we renamed something.
   */
  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  events: string[];

  /** Allowed advisory severities; empty means every severity. */
  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  severities: string[];

  @Column({ type: 'boolean', default: true })
  active: boolean;

  /**
   * Consecutive failed deliveries. Reset on any success. This drives automatic
   * disabling so a dead endpoint stops consuming the retry budget forever.
   */
  @Column({ type: 'int', name: 'consecutive_failures', default: 0 })
  consecutiveFailures: number;

  @Column({ type: 'timestamptz', name: 'disabled_at', nullable: true })
  disabledAt: Date | null;

  /** Why it was disabled, so an operator is not left guessing. */
  @Column({ type: 'text', name: 'disabled_reason', nullable: true })
  disabledReason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}