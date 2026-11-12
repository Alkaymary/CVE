import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * One report that was actually issued.
 *
 * The report itself is never stored when it is merely previewed: it is a
 * rendering of the data at that moment. This table is the archive of documents
 * that left the platform, so an export can be produced later as evidence: the
 * exact bytes, the window they describe, and the hash that proves the file has
 * not changed since.
 *
 * A tenant table, because a department's issued documents are its own.
 */
@Entity('report_exports')
@Index('report_export_project_time_idx', ['projectId', 'createdAt'])
export class ReportExportEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Index()
  @Column({ name: 'project_id', type: 'int' })
  projectId: number;

  /** Deterministic id printed on the cover, e.g. `MENTA-INV-20261104`. */
  @Index()
  @Column({ name: 'document_id', type: 'varchar', length: 64 })
  documentId: string;

  @Column({ type: 'varchar', length: 30 })
  kind: string;

  @Column({ type: 'varchar', length: 10 })
  period: string;

  @Column({ type: 'varchar', length: 10 })
  format: string;

  @Column({ type: 'varchar', length: 5 })
  lang: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'varchar', length: 200 })
  filename: string;

  @Column({ type: 'varchar', length: 120 })
  mime: string;

  @Column({ type: 'int' })
  size: number;

  /** SHA-256 of the stored bytes, so a re-download can be verified. */
  @Column({ name: 'sha256', type: 'varchar', length: 64 })
  sha256: string;

  @Column({ name: 'window_from', type: 'timestamptz' })
  windowFrom: Date;

  @Column({ name: 'window_to', type: 'timestamptz' })
  windowTo: Date;

  @Column({ name: 'generated_by_user_id', type: 'int', nullable: true })
  generatedByUserId: number | null;

  /** The file itself: the archive is the bytes, not a link to them. */
  @Column({ type: 'bytea' })
  data: Buffer;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
