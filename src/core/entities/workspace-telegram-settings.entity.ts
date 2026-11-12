import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/**
 * Optional per-department Telegram message template (ADR-0017, ADR-0018).
 *
 * A missing row, or a null `textTemplate`, keeps the built-in advisory rendering.
 * The template is MarkdownV2-shaped: literal text is used as written and every
 * `{{variable}}` is escaped before insertion, so a URL or a parenthesis in a
 * CVE description cannot break the message.
 */
@Entity('workspace_telegram_settings')
export class WorkspaceTelegramSettingsEntity {
  @PrimaryColumn({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  /** MarkdownV2 body with `{{variable}}` placeholders; null keeps the built-in message. */
  @Column({ name: 'text_template', type: 'text', nullable: true })
  textTemplate: string | null;

  /** Per-event bodies keyed by event name; win over the workspace text above. */
  @Column({ name: 'event_templates', type: 'jsonb', default: () => "'{}'::jsonb" })
  eventTemplates: Record<string, { text: string; updatedAt: string; updatedBy: string | null }>;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ name: 'updated_by', type: 'text', nullable: true })
  updatedBy: string | null;
}
