import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/** What a project document can be, as a closed list the UI can translate. */
export const DOCUMENT_CATEGORIES = [
  'report',
  'contract',
  'evidence',
  'policy',
  'deliverable',
  'other',
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

/**
 * A file in the project binder: a signed contract, an evidence pack, a policy
 * or a deliverable. The bytes live beside the row in the department schema, so
 * a document and its metadata are written and removed together, and the hash
 * proves the stored file is the one that was uploaded.
 */
@Entity('project_documents')
@Index('project_document_project_time_idx', ['projectId', 'createdAt'])
export class ProjectDocumentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Index()
  @Column({ name: 'project_id', type: 'int' })
  projectId: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'varchar', length: 30, default: 'other' })
  category: DocumentCategory;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'varchar', length: 200 })
  filename: string;

  /** Detected from the bytes, never trusted from the upload header. */
  @Column({ type: 'varchar', length: 120 })
  mime: string;

  /** `image` or `document`; decides inline preview versus download. */
  @Column({ type: 'varchar', length: 20 })
  kind: 'image' | 'document';

  @Column({ type: 'int' })
  size: number;

  @Column({ type: 'varchar', length: 64 })
  sha256: string;

  @Column({ type: 'bytea' })
  data: Buffer;

  @Column({ name: 'uploaded_by_user_id', type: 'int', nullable: true })
  uploadedByUserId: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
