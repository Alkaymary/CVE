import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** A free-form diagram (shapes + connectors + text) for presentation building. */
@Entity('diagrams')
export class DiagramEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  data: Record<string, unknown>;

  /** Public share token; the design is reachable at #share/<publicId> when published. */
  @Index({ unique: true })
  @Column({ name: 'public_id', type: 'varchar', length: 32, nullable: true })
  publicId: string | null;

  @Column({ type: 'boolean', default: false })
  published: boolean;

  /** scrypt hash of the optional share-link password (null = open link). */
  @Column({ name: 'share_password_hash', type: 'varchar', length: 200, nullable: true })
  sharePasswordHash?: string | null;

  /** Not a column. Set by the service on responses to show a password is set. */
  passwordProtected?: boolean;

  /** Number of registered views of the public link. */
  @Column({ type: 'int', default: 0 })
  views: number;

  @Column({ name: 'last_viewed_at', type: 'timestamptz', nullable: true })
  lastViewedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
