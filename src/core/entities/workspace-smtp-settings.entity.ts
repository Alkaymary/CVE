import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/**
 * Optional per-department SMTP relay (ADR-0017).
 *
 * A missing row, or `enabled = false`, means the platform SMTP from the environment
 * applies. A department row is used only by that department's email channels, so one
 * department can send from its own domain without changing the platform relay.
 *
 * The password is encrypted with ENCRYPTION_SECRET_KEY and never returned by the API.
 */
@Entity('workspace_smtp_settings')
export class WorkspaceSmtpSettingsEntity {
  @PrimaryColumn({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ type: 'boolean', default: false })
  enabled: boolean;

  @Column({ type: 'text', nullable: true })
  host: string | null;

  @Column({ type: 'int', default: 587 })
  port: number;

  @Column({ type: 'boolean', default: false })
  secure: boolean;

  @Column({ type: 'text', nullable: true })
  username: string | null;

  @Column({ name: 'password_encrypted', type: 'text', nullable: true })
  passwordEncrypted: string | null;

  @Column({ name: 'from_address', type: 'text', nullable: true })
  fromAddress: string | null;

  /** Optional subject line for the HTML template; `{{event}}`-style variables allowed. */
  @Column({ name: 'subject_template', type: 'text', nullable: true })
  subjectTemplate: string | null;

  /** Optional HTML body. Null keeps the built-in plain-text message. */
  @Column({ name: 'html_template', type: 'text', nullable: true })
  htmlTemplate: string | null;

  /**
   * Per-category overrides, keyed by event category (vulnerability, asset, ...).
   * A missing or empty entry falls back to the default subject/html above.
   */
  /** Per-event overrides keyed by event name; wins over the category entry. */
  @Column({ name: 'event_templates', type: 'jsonb', default: () => "'{}'::jsonb" })
  eventTemplates: Record<string, { subject: string | null; html: string | null; updatedAt: string; updatedBy: string | null }>;

  @Column({ name: 'category_templates', type: 'jsonb', default: () => "'{}'::jsonb" })
  categoryTemplates: Record<string, { subject: string | null; html: string | null; updatedAt: string; updatedBy: string | null }>;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ name: 'updated_by', type: 'text', nullable: true })
  updatedBy: string | null;
}
