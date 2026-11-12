import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * An isolated tenant: its own users, assets, topology and diagrams.
 * Vulnerability intelligence and synchronization stay global.
 */
@Entity('workspaces')
export class WorkspaceEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 120 })
  name: string;

  /** Shareable identifier used to join this tenant (ADR-0018). Unique and permanent. */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64 })
  slug: string;

  /** Uploaded logo as a small data URL; the UI falls back to a monogram. */
  @Column({ name: 'logo_data_url', type: 'text', nullable: true })
  logoDataUrl: string | null;

  /** Business contact details captured at signup. */
  @Column({ type: 'text', nullable: true })
  address: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  website: string | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  phone: string | null;

  /** The workspace that receives pre-existing data and legacy accounts. */
  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault: boolean;

  /** Dedicated PostgreSQL database for this tenant (database-per-workspace). */
  @Index({ unique: true })
  @Column({ name: 'database_name', type: 'varchar', length: 64, nullable: true })
  databaseName: string | null;

  /** pending | provisioning | ready | failed */
  @Column({ name: 'provision_status', type: 'varchar', length: 16, default: 'pending' })
  provisionStatus: 'pending' | 'provisioning' | 'ready' | 'failed';

  /**
   * Department schema inside the shared database (ADR-0016), for example
   * `ws_1`. Null means the department still reads the legacy `public` tables.
   */
  @Index({ unique: true })
  @Column({ name: 'schema_name', type: 'varchar', length: 64, nullable: true })
  schemaName: string | null;

  @Column({ name: 'provisioned_at', type: 'timestamptz', nullable: true })
  provisionedAt: Date | null;

  @Column({ name: 'provision_error', type: 'text', nullable: true })
  provisionError: string | null;

  /**
   * Department lifecycle (ADR-0015): `active` accepts writes, `suspended` and
   * `archived` are read-only, and neither deletes data.
   */
  @Index()
  @Column({ type: 'varchar', length: 16, default: 'active' })
  status: 'active' | 'suspended' | 'archived';

  @Column({ name: 'status_changed_at', type: 'timestamptz', nullable: true })
  statusChangedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
