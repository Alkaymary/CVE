import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * One alert that a project owner received because new findings landed on their
 * assets. The row is the record of the notification, not of the finding: it says
 * what was announced, to whom, and whether the email left the building.
 */
@Entity('project_alerts')
@Index('project_alert_project_time_idx', ['projectId', 'createdAt'])
export class ProjectAlertEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Index()
  @Column({ name: 'project_id', type: 'int' })
  projectId: number;

  /** The accountable account this alert belongs to. */
  @Index()
  @Column({ name: 'owner_user_id', type: 'int', nullable: true })
  ownerUserId: number | null;

  @Column({ name: 'finding_count', type: 'int' })
  findingCount: number;

  @Column({ name: 'asset_count', type: 'int' })
  assetCount: number;

  /** The announced findings, capped: cve, severity, certainty, asset name. */
  @Column({ type: 'jsonb' })
  items: Array<{
    findingId: number;
    cveId: string;
    severity: string;
    assetId: number;
    assetName: string;
    assetUrl: string | null;
    /** The detected product the advisory matched, when it can be named. */
    component: string | null;
    version: string | null;
    /** The advisory's CPE product that made the match. */
    product: string | null;
    technology?: string | null;
    technologyVendor?: string | null;
    confidence?: string | null;
    certainty?: string | null;
    cvssScore?: number | null;
  }>;

  @Column({ name: 'email_status', type: 'varchar', length: 20, default: 'skipped' })
  emailStatus: 'sent' | 'skipped' | 'failed';

  @Column({ name: 'email_detail', type: 'text', nullable: true })
  emailDetail: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
