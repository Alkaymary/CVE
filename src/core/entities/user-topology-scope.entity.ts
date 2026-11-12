import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

export const TOPOLOGY_SCOPE_KINDS = ['container', 'service', 'task'] as const;

export type TopologyScopeKind = (typeof TOPOLOGY_SCOPE_KINDS)[number];

/**
 * A topology grant that expands to every asset beneath the container, service
 * or task. Kept separate from direct asset grants so the hierarchy can change
 * without rewriting a user's direct assignments.
 */
@Entity('user_topology_scopes')
@Unique('user_topology_scopes_user_workspace_ref_uniq', ['userId', 'workspaceId', 'kind', 'refId'])
export class UserTopologyScopeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  /** Department the grant belongs to, so a grant never leaks across tenants. */
  @Index()
  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'varchar', length: 16 })
  kind: TopologyScopeKind;

  @Column({ name: 'ref_id', type: 'int' })
  refId: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
