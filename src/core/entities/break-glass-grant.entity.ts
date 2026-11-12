import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export const BREAK_GLASS_STATUSES = ['pending', 'active', 'expired', 'revoked', 'denied'] as const;

export type BreakGlassStatus = (typeof BREAK_GLASS_STATUSES)[number];

/**
 * Documented platform access to one department's rows (ADR-0015).
 *
 * A grant needs a reason, a ticket, a second approver and a time box. Reads
 * through it are written to the department audit log, and the grant expires on
 * its own. It never grants writes, and it is not a membership.
 */
@Entity('break_glass_grants')
@Index('break_glass_workspace_status_idx', ['workspaceId', 'status'])
export class BreakGlassGrantEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ name: 'requester_user_id', type: 'int' })
  requesterUserId: number;

  @Column({ name: 'approver_user_id', type: 'int', nullable: true })
  approverUserId: number | null;

  @Column({ type: 'varchar', length: 500 })
  reason: string;

  @Column({ name: 'ticket_ref', type: 'varchar', length: 80 })
  ticketRef: string;

  @Column({ type: 'varchar', length: 16, default: 'pending' })
  status: BreakGlassStatus;

  @Column({ name: 'requested_minutes', type: 'int', default: 60 })
  requestedMinutes: number;

  @CreateDateColumn({ name: 'requested_at', type: 'timestamptz' })
  requestedAt: Date;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt: Date | null;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt: Date | null;

  @Column({ name: 'denied_at', type: 'timestamptz', nullable: true })
  deniedAt: Date | null;
}
