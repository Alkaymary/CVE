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
 * An engagement that tests a scoped set of the project's assets (ADR-0019).
 *
 * The row is the record of the engagement, not of its results: findings stay in
 * the exposure layer, so an assessment never becomes a second truth about how
 * many vulnerabilities exist. What this row owns is the authorization and its
 * window, because testing without a current written authorization is the risk
 * this tab exists to expose.
 */
export const ASSESSMENT_KINDS = [
  'penetration_test',
  'vulnerability_scan',
  'configuration_review',
  'code_review',
  'red_team',
  'compliance_audit',
  'physical_test',
  'other',
] as const;

export const ASSESSMENT_STATUSES = [
  'planned',
  'authorized',
  'in_progress',
  'completed',
  'cancelled',
] as const;

/** A finished or abandoned engagement is a record, not outstanding work. */
export const ASSESSMENT_CLOSED_STATUSES: ReadonlyArray<string> = ['completed', 'cancelled'];

/**
 * Any status past `planned` claims the work was sanctioned, so the authorization
 * reference, the authorising party, the scope and both ends of the window must
 * exist. `cancelled` is exempt: an engagement can be dropped before it is
 * authorised, and forcing paperwork onto a cancelled row would invite fake data.
 */
export const ASSESSMENT_AUTHORIZATION_STATUSES: ReadonlyArray<string> = [
  'authorized',
  'in_progress',
  'completed',
];

export const ASSESSMENT_WINDOW_STATES = ['unscheduled', 'upcoming', 'open', 'closed'] as const;

export type AssessmentKind = (typeof ASSESSMENT_KINDS)[number];
export type AssessmentStatus = (typeof ASSESSMENT_STATUSES)[number];
export type AssessmentWindowState = (typeof ASSESSMENT_WINDOW_STATES)[number];

@Entity('project_assessments')
@Index('project_assessments_project_window_idx', ['projectId', 'validFrom', 'validTo'])
@Index('project_assessments_project_status_idx', ['projectId', 'status'])
export class ProjectAssessmentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /** Department (tenant) that owns the row. */
  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Index()
  @Column({ name: 'project_id', type: 'int' })
  projectId: number;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 30, default: 'penetration_test' })
  kind: AssessmentKind;

  @Column({ type: 'varchar', length: 20, default: 'planned' })
  status: AssessmentStatus;

  /** Ticket, statement-of-work or engagement number the authorization lives in. */
  @Column({ name: 'authorization_ref', type: 'varchar', length: 120, nullable: true })
  authorizationRef: string | null;

  /** Who sanctioned the work: a named person or office, not a platform account. */
  @Column({ name: 'authorized_by', type: 'varchar', length: 160, nullable: true })
  authorizedBy: string | null;

  /** Start of the authorization window; a date-only input is its first UTC day. */
  @Column({ name: 'valid_from', type: 'timestamptz', nullable: true })
  validFrom: Date | null;

  /** End of the authorization window; a date-only input is its last UTC day. */
  @Column({ name: 'valid_to', type: 'timestamptz', nullable: true })
  validTo: Date | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'created_by_user_id', type: 'int', nullable: true })
  createdByUserId: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}

/**
 * Scope of an assessment. A join table rather than an array column so the
 * coverage question ("which assets were ever tested?") stays a plain query.
 */
@Entity('project_assessment_assets')
@Unique('project_assessment_assets_uniq', ['assessmentId', 'assetId'])
export class ProjectAssessmentAssetEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'assessment_id', type: 'int' })
  assessmentId: number;

  @Index()
  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;
}

/**
 * Who performs the engagement. A set, not a column: an assessment is delivered
 * by a team, and the platform account is the right link because the assessor is
 * a user of this department, not a `people` contact.
 */
@Entity('project_assessment_assessors')
@Unique('project_assessment_assessors_uniq', ['assessmentId', 'userId'])
export class ProjectAssessmentAssessorEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'assessment_id', type: 'int' })
  assessmentId: number;

  @Index()
  @Column({ name: 'user_id', type: 'int' })
  userId: number;
}
