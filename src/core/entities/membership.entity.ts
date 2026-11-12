import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * One account's membership in one department (ADR-0014). Tenant authority —
 * role, permissions and scope — lives here, not on the user row, so the same
 * person can serve two departments with different rights.
 */
@Entity('memberships')
@Index('memberships_user_workspace_uniq', ['userId', 'workspaceId'], { unique: true })
export class MembershipEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ type: 'varchar', length: 16, default: 'viewer' })
  role: string;

  /** Explicit grants; an empty array means "use the role preset". */
  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  permissions: string[];

  @Column({ name: 'scope_all', type: 'boolean', default: true })
  scopeAll: boolean;

  /** Null means permanent; an expired membership is treated as absent. */
  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
