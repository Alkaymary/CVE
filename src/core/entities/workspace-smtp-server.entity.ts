import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * An additional SMTP relay owned by one department (ADR-0017).
 *
 * The single row in `workspace_smtp_settings` remains the department default relay;
 * these are extra servers an email subscription can choose by name, so one department
 * can send transactional alerts from one domain and reports from another.
 */
@Entity('workspace_smtp_servers')
export class WorkspaceSmtpServerEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text' })
  host: string;

  @Column({ type: 'int', default: 587 })
  port: number;

  @Column({ type: 'boolean', default: false })
  secure: boolean;

  @Column({ type: 'text', nullable: true })
  username: string | null;

  @Column({ name: 'password_encrypted', type: 'text', nullable: true })
  passwordEncrypted: string | null;

  @Column({ name: 'from_address', type: 'text' })
  fromAddress: string;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ name: 'verified_at', type: 'timestamptz', nullable: true })
  verifiedAt: Date | null;

  @Column({ name: 'last_error', type: 'text', nullable: true })
  lastError: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
