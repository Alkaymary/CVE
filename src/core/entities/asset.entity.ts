import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum AssetStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

@Entity('assets')
@Index('assets_workspace_name_uniq', ['workspaceId', 'name'], { unique: true })
export class AssetEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Index()
  @Column({ type: 'varchar', length: 200, nullable: true })
  vendor: string | null;

  @Index()
  @Column({ type: 'varchar', length: 200, nullable: true })
  product: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  version: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  url: string | null;

  /** Supplied DNS/A-record address for inventory context; not necessarily verified live. */
  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null;

  @Index()
  @Column({ name: 'service_id', type: 'int', nullable: true })
  serviceId: number | null;

  @Index()
  @Column({ name: 'task_id', type: 'int', nullable: true })
  taskId: number | null;

  /** Parent asset when this row is a subdomain of another asset. */
  @Index()
  @Column({ name: 'parent_asset_id', type: 'int', nullable: true })
  parentAssetId: number | null;

  /** Project inside the same department. Null means "not assigned yet". */
  @Index()
  @Column({ name: 'project_id', type: 'int', nullable: true })
  projectId: number | null;

  @Index()
  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'int', default: 0 })
  position: number;

  @Column({ type: 'varchar', length: 20, default: 'medium' })
  criticality: string;

  /**
   * Lifecycle state. A suspended asset keeps its findings and history but is
   * excluded from matching and from every exposure aggregate — see ADR 0003.
   * Defaulting at the column level means existing rows read as ACTIVE without
   * a backfill, and a row can never be inserted without a state.
   */
  @Index()
  @Column({ type: 'varchar', length: 20, default: AssetStatus.ACTIVE })
  status: AssetStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
