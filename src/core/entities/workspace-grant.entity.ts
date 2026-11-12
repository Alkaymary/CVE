import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * One-time access grant for a tenant (ADR-0018).
 *
 * The code itself is never stored: only its SHA-256 hash, so a leaked database row
 * cannot be replayed as a credential. It carries the role, the explicit permissions and
 * the deadline the tenant administrator chose, and it can be used exactly once.
 */
@Entity('workspace_grants')
export class WorkspaceGrantEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ name: 'code_hash', type: 'text', unique: true })
  codeHash: string;

  @Column({ type: 'varchar', length: 16, default: 'viewer' })
  role: string;

  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  permissions: string[];

  @Column({ name: 'scope_all', type: 'boolean', default: true })
  scopeAll: boolean;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'used_at', type: 'timestamptz', nullable: true })
  usedAt: Date | null;

  @Column({ name: 'used_by', type: 'int', nullable: true })
  usedBy: number | null;

  @Column({ name: 'created_by', type: 'int', nullable: true })
  createdBy: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt: Date | null;
}
