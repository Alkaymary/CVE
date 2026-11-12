import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** A named group of Telegram chat IDs subscribed to integration events. */
@Entity({ schema: 'public', name: 'telegram_subscriptions' })
export class TelegramSubscriptionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /** Owning department (ADR-0017); null is platform-wide. */
  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'text' })
  name: string;

  /** Encrypted per-bot token. Null is retained for legacy subscriptions using the global token. */
  @Column({ type: 'text', name: 'bot_token_encrypted', nullable: true })
  botTokenEncrypted: string | null;

  /** Selected verified Bot source. Null is retained for legacy token-backed subscriptions. */
  @Column({ type: 'int', name: 'bot_id', nullable: true })
  botId: number | null;

  /** Telegram chat IDs. Numeric strings; negative IDs address groups and channels. */
  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  chatIds: string[];

  /**
   * Display names resolved through the bot's getChat, keyed by chat ID. Best-effort:
   * a chat the bot cannot see keeps its bare ID, and a stale name is only cosmetic.
   */
  @Column({ name: 'chat_titles', type: 'jsonb', default: () => `'{}'::jsonb` })
  chatTitles: Record<string, string>;

  /** Empty means every event, matching webhook subscription semantics. */
  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  events: string[];

  /** Allowed advisory severities; empty means every severity. */
  @Column({ type: 'jsonb', default: () => `'[]'::jsonb` })
  severities: string[];

  /** Empty means all assets; otherwise resource events are scoped to these asset IDs. */
  @Column({ type: 'jsonb', name: 'asset_ids', default: () => `'[]'::jsonb` })
  assetIds: number[];

  /** Original topology nodes selected in the subscription wizard. */
  @Column({ type: 'jsonb', name: 'asset_scope', default: () => `'[]'::jsonb` })
  assetScope: { kind: 'asset' | 'service' | 'container' | 'task'; id: number }[];

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'int', name: 'consecutive_failures', default: 0 })
  consecutiveFailures: number;

  @Column({ type: 'timestamptz', name: 'disabled_at', nullable: true })
  disabledAt: Date | null;

  @Column({ type: 'text', name: 'disabled_reason', nullable: true })
  disabledReason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
