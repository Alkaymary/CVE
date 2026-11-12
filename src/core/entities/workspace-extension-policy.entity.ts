import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/**
 * Per-department extension capability policy (ADR-0031).
 *
 * A missing row means every capability is allowed. Disabling a flag refuses new
 * creates/enables for that capability and skips outbox enqueue to existing
 * channels of that type without deleting them.
 */
@Entity('workspace_extension_policy')
export class WorkspaceExtensionPolicyEntity {
  @PrimaryColumn({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ name: 'allow_webhook', type: 'boolean', default: true })
  allowWebhook: boolean;

  @Column({ name: 'allow_email', type: 'boolean', default: true })
  allowEmail: boolean;

  @Column({ name: 'allow_telegram', type: 'boolean', default: true })
  allowTelegram: boolean;

  @Column({ name: 'allow_ai', type: 'boolean', default: true })
  allowAi: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ name: 'updated_by', type: 'text', nullable: true })
  updatedBy: string | null;
}
