import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Agenda items are work management, not a calendar (ADR-0019): one row with a
 * kind plus sets of assets and responsible accounts, so a milestone, a meeting
 * and a remediation follow-up share one lifecycle and one list.
 */
export const AGENDA_KINDS = [
  'milestone',
  'task',
  'meeting',
  'assessment',
  'deliverable',
  'deadline',
  'risk',
  'approval',
  'remediation_followup',
] as const;

export const AGENDA_STATUSES = ['planned', 'in_progress', 'blocked', 'done', 'cancelled'] as const;

/** A closed item no longer counts as outstanding work, whatever its date. */
export const AGENDA_CLOSED_STATUSES: ReadonlyArray<string> = ['done', 'cancelled'];

export const AGENDA_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

export type AgendaKind = (typeof AGENDA_KINDS)[number];
export type AgendaStatus = (typeof AGENDA_STATUSES)[number];
export type AgendaPriority = (typeof AGENDA_PRIORITIES)[number];

@Entity('project_agenda_items')
@Index('project_agenda_project_due_idx', ['projectId', 'dueAt'])
@Index('project_agenda_project_status_idx', ['projectId', 'status'])
export class ProjectAgendaItemEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /** Department (tenant) that owns the row, so a workspace filter is cheap. */
  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Index()
  @Column({ name: 'project_id', type: 'int' })
  projectId: number;

  @Column({ type: 'varchar', length: 30, default: 'task' })
  kind: AgendaKind;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 10, default: 'medium' })
  priority: AgendaPriority;

  @Column({ type: 'varchar', length: 20, default: 'planned' })
  status: AgendaStatus;

  /** When the work must be finished. Null means "unscheduled", not "today". */
  @Column({ name: 'due_at', type: 'timestamptz', nullable: true })
  dueAt: Date | null;

  /** Optional start of a window (assessment, maintenance, meeting). */
  @Column({ name: 'starts_at', type: 'timestamptz', nullable: true })
  startsAt: Date | null;

  /** CVE the item follows up, when the item exists because of one finding. */
  @Column({ name: 'cve_id', type: 'varchar', length: 40, nullable: true })
  cveId: string | null;

  @Column({ name: 'created_by_user_id', type: 'int', nullable: true })
  createdByUserId: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

/**
 * The accounts responsible for an item. One item can be shared work, so the
 * link is a set, exactly like the assessment scope: a join row per account, a
 * unique pair, and a cascade when the item goes.
 */
@Entity('project_agenda_item_assignees')
@Unique(['itemId', 'userId'])
export class ProjectAgendaItemAssigneeEntity {  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'item_id', type: 'int' })
  itemId: number;

  @Index()
  @Column({ name: 'user_id', type: 'int' })
  userId: number;
}

/** The assets an item covers; more than one when the work spans a surface. */
@Entity('project_agenda_item_assets')
@Unique(['itemId', 'assetId'])
export class ProjectAgendaItemAssetEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'item_id', type: 'int' })
  itemId: number;

  @Index()
  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;
}
