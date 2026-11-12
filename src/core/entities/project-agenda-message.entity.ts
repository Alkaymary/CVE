import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * The conversation on one agenda item, and the record of what happened to it.
 *
 * A message is a short note with an optional set of attachments; the bytes live
 * in the database so a message and its files are written and removed together,
 * and so a department schema stays a complete copy of its own data. The event
 * row is the item's history: it names the actor and stores the change itself,
 * not a sentence, so the UI can print it in either language.
 */
@Entity('project_agenda_messages')
@Index('project_agenda_message_item_idx', ['itemId', 'createdAt'])
export class ProjectAgendaMessageEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ name: 'item_id', type: 'int' })
  itemId: number;

  @Column({ name: 'author_user_id', type: 'int', nullable: true })
  authorUserId: number | null;

  /** Null when the message carries only attachments. */
  @Column({ type: 'text', nullable: true })
  body: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

@Entity('project_agenda_message_files')
export class ProjectAgendaMessageFileEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Index()
  @Column({ name: 'message_id', type: 'int' })
  messageId: number;

  @Column({ type: 'varchar', length: 200 })
  filename: string;

  /** Detected from the bytes, never trusted from the upload header. */
  @Column({ type: 'varchar', length: 100 })
  mime: string;

  /** `image` or `document`; decides inline preview versus download. */
  @Column({ type: 'varchar', length: 20 })
  kind: 'image' | 'document';

  @Column({ type: 'int' })
  size: number;

  @Column({ type: 'bytea' })
  data: Buffer;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

/** Event kinds are a closed list so the client can switch on them. */
export const AGENDA_EVENT_KINDS = [
  'created',
  'status',
  'priority',
  'assignment',
  'assets',
  'updated',
  'message',
] as const;

export type AgendaEventKind = (typeof AGENDA_EVENT_KINDS)[number];

@Entity('project_agenda_events')
@Index('project_agenda_event_item_idx', ['itemId', 'createdAt'])
export class ProjectAgendaEventEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ name: 'item_id', type: 'int' })
  itemId: number;

  @Column({ name: 'actor_user_id', type: 'int', nullable: true })
  actorUserId: number | null;

  @Column({ type: 'varchar', length: 30 })
  kind: AgendaEventKind;

  /**
   * What changed, in a shape the client prints: `{from,to}` for a status,
   * `{added,removed}` for a set, `{fields}` for a plain edit. Names are kept as
   * they were, because a history that renames its past is not a history.
   */
  @Column({ type: 'jsonb', nullable: true })
  changes: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
