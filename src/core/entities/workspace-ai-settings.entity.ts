import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/**
 * Per-department AI overrides (ADR-0017).
 *
 * A missing row means "inherit the platform key": the department console shows the
 * platform model and the platform remains the only caller. A row exists only once an
 * operator has deliberately configured that department, and `enabled` is the switch
 * that decides whether the department key is used at all.
 *
 * The API key is stored encrypted and is never returned by any endpoint; the console
 * only learns whether a key exists.
 */
@Entity('workspace_ai_settings')
export class WorkspaceAiSettingsEntity {
  @PrimaryColumn({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ type: 'boolean', default: false })
  enabled: boolean;

  @Column({ name: 'api_key_encrypted', type: 'text', nullable: true })
  apiKeyEncrypted: string | null;

  @Column({ type: 'text', default: 'deepseek-chat' })
  model: string;

  @Column({ name: 'base_url', type: 'text', default: 'https://api.deepseek.com' })
  baseUrl: string;

  /** Null means unlimited; the counter is still kept for reporting. */
  @Column({ name: 'daily_request_limit', type: 'int', nullable: true })
  dailyRequestLimit: number | null;

  @Column({ name: 'allow_report', type: 'boolean', default: true })
  allowReport: boolean;

  @Column({ name: 'allow_verify', type: 'boolean', default: true })
  allowVerify: boolean;

  @Column({ name: 'allow_poc', type: 'boolean', default: true })
  allowPoc: boolean;

  @Column({ name: 'requests_today', type: 'int', default: 0 })
  requestsToday: number;

  @Column({ name: 'counter_date', type: 'date', default: () => 'CURRENT_DATE' })
  counterDate: string;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ name: 'updated_by', type: 'text', nullable: true })
  updatedBy: string | null;
}
