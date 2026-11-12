import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** A named group of email recipients subscribed to integration events. */
@Entity({ schema: 'public', name: 'email_subscriptions' })
export class EmailSubscriptionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /** Owning department (ADR-0017); null is platform-wide. */
  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  /** Named SMTP server for this subscription; null uses the department default relay. */
  @Column({ name: 'server_id', type: 'int', nullable: true })
  serverId: number | null;

  @Column({ type: 'text' })
  name: string;

  /** Recipient addresses. SMTP credentials remain in environment configuration. */
  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  recipients: string[];

  /** Empty means every event, matching webhook subscription semantics. */
  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  events: string[];

  /** Allowed advisory severities; empty means every severity. */
  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  severities: string[];

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'int', name: 'consecutive_failures', default: 0 })
  consecutiveFailures: number;

  @Column({ type: 'timestamptz', name: 'disabled_at', nullable: true })
  disabledAt: Date | null;

  @Column({ type: 'text', name: 'disabled_reason', nullable: true })
  disabledReason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
