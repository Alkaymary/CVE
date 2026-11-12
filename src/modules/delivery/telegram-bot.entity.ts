import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('telegram_bots')
export class TelegramBotEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /** Owning department (ADR-0017); null is a platform-wide bot. */
  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text', name: 'bot_token_encrypted' })
  botTokenEncrypted: string;

  @Column({ type: 'text', nullable: true })
  username: string | null;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'timestamptz', name: 'verified_at', nullable: true })
  verifiedAt: Date | null;

  @Column({ type: 'text', name: 'last_error', nullable: true })
  lastError: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
