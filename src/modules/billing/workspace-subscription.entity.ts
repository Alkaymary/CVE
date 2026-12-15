import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';

/**
 * One subscription per workspace. Feature-owned persistence (like delivery), so
 * it stays beside the billing module rather than in core/entities.
 *
 * There is deliberately no payment-card data here: the provider holds payment
 * state and this row only references it by `externalId`.
 */
@Entity('workspace_subscriptions')
export class WorkspaceSubscriptionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ name: 'plan_code', type: 'varchar', length: 32 })
  planCode: string;

  /** trialing | active | past_due | canceled */
  @Column({ type: 'varchar', length: 16, default: 'active' })
  status: SubscriptionStatus;

  /** Who owns the payment relationship: `manual` today, `stripe` when wired. */
  @Column({ type: 'varchar', length: 32, default: 'manual' })
  provider: string;

  /** Provider-side identifier (Stripe subscription id, etc.). */
  @Column({ name: 'external_id', type: 'varchar', length: 128, nullable: true })
  externalId: string | null;

  @Column({ name: 'period_start', type: 'timestamptz', nullable: true })
  periodStart: Date | null;

  @Column({ name: 'period_end', type: 'timestamptz', nullable: true })
  periodEnd: Date | null;

  /** The immutable plan snapshot this subscription was sold on. */
  @Column({ name: 'plan_version_id', type: 'int', nullable: true })
  planVersionId: number | null;

  /** Set while `status = 'trialing'`; the trial ends at this instant. */
  @Column({ name: 'trial_ends_at', type: 'timestamptz', nullable: true })
  trialEndsAt: Date | null;

  @Column({ name: 'canceled_at', type: 'timestamptz', nullable: true })
  canceledAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
