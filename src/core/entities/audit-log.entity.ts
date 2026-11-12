import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Append-only audit trail (ADR-0015, ADR-0028). Each row chains to the previous
 * row of the same department through `prev_hash`, so removing or editing history
 * breaks the chain and `AuditService.verify` reports the first broken entry.
 *
 * Rows are never updated or deleted by the application; the migration also
 * installs a database trigger that rejects UPDATE and DELETE.
 *
 * The typed columns (category, severity, source, actor, request, target,
 * summary, changes) are what makes the trail queryable. `metadata` stays for
 * the safe technical context that has no column of its own.
 */
@Entity('audit_log')
@Index('audit_log_workspace_id_idx', ['workspaceId', 'id'])
@Index('audit_log_actor_idx', ['actorUserId', 'id'])
@Index('audit_log_created_at_idx', ['createdAt'])
@Index('audit_log_occurred_at_idx', ['occurredAt'])
@Index('audit_log_category_idx', ['category', 'occurredAt'])
@Index('audit_log_target_idx', ['targetType', 'targetId', 'occurredAt'])
@Index('audit_log_request_idx', ['requestId'])
export class AuditLogEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /** Department the action belongs to; null for platform-only actions. */
  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  /** When the action actually happened, versus when the row was written. */
  @Column({ name: 'occurred_at', type: 'timestamptz', default: () => 'now()' })
  occurredAt: Date;

  @Column({ name: 'actor_user_id', type: 'int', nullable: true })
  actorUserId: number | null;

  @Column({ name: 'actor_username', type: 'varchar', length: 32, default: '' })
  actorUsername: string;

  /** user | system | integration | anonymous */
  @Column({ name: 'actor_type', type: 'varchar', length: 16, default: 'user' })
  actorType: string;

  /** Set when a platform operator acted on behalf of a department member. */
  @Column({ name: 'on_behalf_of_user_id', type: 'int', nullable: true })
  onBehalfOfUserId: number | null;

  /** Stable action key, for example `asset.update` or `auth.login`. */
  @Index()
  @Column({ type: 'varchar', length: 64 })
  action: string;

  /** read | write | auth | access | security | config | integration | system | domain */
  @Column({ type: 'varchar', length: 16, default: 'domain' })
  category: string;

  /** info | notice | warning | critical */
  @Column({ type: 'varchar', length: 16, default: 'info' })
  severity: string;

  /** api | ui | job | sync | webhook | cli */
  @Column({ type: 'varchar', length: 16, default: 'api' })
  source: string;

  @Column({ name: 'target_type', type: 'varchar', length: 32, nullable: true })
  targetType: string | null;

  @Column({ name: 'target_id', type: 'varchar', length: 64, nullable: true })
  targetId: string | null;

  /** Human label captured at write time, so it survives a rename or deletion. */
  @Column({ name: 'target_label', type: 'varchar', length: 200, nullable: true })
  targetLabel: string | null;

  /** success | failure | denied | partial */
  @Column({ type: 'varchar', length: 16, default: 'success' })
  outcome: string;

  /** Short human reason, used by break-glass and lifecycle entries. */
  @Column({ type: 'varchar', length: 500, nullable: true })
  reason: string | null;

  /** One sentence an operator can read without opening the row. */
  @Column({ type: 'text', nullable: true })
  summary: string | null;

  /** `[{ field, before, after, redacted }]`; secrets are never stored. */
  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  changes: Array<Record<string, unknown>>;

  /** Correlation: every row produced by one request shares this id. */
  @Column({ name: 'request_id', type: 'uuid', nullable: true })
  requestId: string | null;

  @Column({ name: 'session_id', type: 'varchar', length: 64, nullable: true })
  sessionId: string | null;

  /** Parent event when one action produced several related entries. */
  @Column({ name: 'parent_event_id', type: 'bigint', nullable: true })
  parentEventId: string | null;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  metadata: Record<string, unknown>;

  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null;

  @Column({ name: 'user_agent', type: 'varchar', length: 300, nullable: true })
  userAgent: string | null;

  @Column({ name: 'prev_hash', type: 'varchar', length: 64, default: '' })
  prevHash: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64 })
  hash: string;

  /**
   * 2 = stable-JSON canonical form. 3 = ADR-0028 typed fields added. Null marks
   * rows written before either fix; their original shape is unrecoverable, so a
   * verifier reports them as legacy instead of pretending they verify.
   */
  @Column({ name: 'hash_version', type: 'int', nullable: true })
  hashVersion: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
