import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';

export type VaultSecretType = 'browser_login' | 'browser_script' | 'cookies' | 'headers' | 'endpoint';

@Entity('dast_vault_secrets')
@Index(['assetId', 'name'], { unique: true })
export class DastVaultSecretEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column({ name: 'asset_id', type: 'int' }) assetId: number;
  @ManyToOne(() => AssetEntity, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'asset_id' }) asset: AssetEntity;
  @Column({ type: 'varchar', length: 100 }) name: string;
  @Column({ type: 'varchar', length: 30 }) type: VaultSecretType;
  @Column({ type: 'text' }) ciphertext: string;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) metadata: Record<string, unknown>;
  @Column({ type: 'boolean', default: true }) enabled: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
