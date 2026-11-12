import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** A project groups assets inside one department. It never spans departments. */
export const PROJECT_STATUSES = ['active', 'archived'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

@Entity('projects')
@Index('projects_workspace_key_uniq', ['workspaceId', 'key'], { unique: true })
export class ProjectEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /** Department (tenant) that owns the project. */
  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  /** Short code shown in lists, unique inside the department. */
  @Column({ type: 'varchar', length: 40 })
  key: string;

  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null;

  /** Optional grouping folder inside the department. Null means "Ungrouped". */
  @Index()
  @Column({ name: 'folder_id', type: 'int', nullable: true })
  folderId: number | null;

  /** Optional project mark, stored as a small PNG/JPEG/WebP data URL. */
  @Column({ name: 'logo_data_url', type: 'text', nullable: true })
  logoDataUrl: string | null;

  /** Accountable owner. Null only for projects created before ownership is set. */
  @Column({ name: 'owner_user_id', type: 'int', nullable: true })
  ownerUserId: number | null;

  /**
   * Named SMTP relay from the department's platform-managed servers
   * (`workspace_smtp_servers`). Null uses the department default / platform
   * transport instead of a named relay.
   */
  @Column({ name: 'smtp_server_id', type: 'int', nullable: true })
  smtpServerId: number | null;

  /**
   * An archived project keeps its assets and findings readable but refuses new
   * assets or triage, mirroring the asset suspension rule in ADR-0003.
   */
  @Index()
  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: ProjectStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
