import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type AssetActivityCategory = 'asset' | 'finding' | 'technology' | 'matching' | 'scan' | 'vault' | 'authentication';
export type AssetActivityOutcome = 'info' | 'success' | 'warning' | 'failed' | 'queued' | 'cancelled';

/** Immutable audit entries for an asset. Deliberately has no asset FK so deletion cannot erase its history. */
@Entity('asset_activity')
@Index('asset_activity_asset_id_idx', ['assetId', 'id'])
@Index('asset_activity_scan_reference_action_uniq', ['category', 'referenceId', 'action'], {
  unique: true,
  where: `"category" = 'scan' AND "reference_id" IS NOT NULL`,
})
export class AssetActivityEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;

  @Column({ name: 'asset_name', type: 'varchar', length: 200 })
  assetName: string;

  @Column({ type: 'varchar', length: 30 })
  category: AssetActivityCategory;

  @Column({ type: 'varchar', length: 60 })
  action: string;

  @Column({ type: 'varchar', length: 20 })
  outcome: AssetActivityOutcome;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  details: Record<string, unknown>;

  @Column({ name: 'reference_id', type: 'varchar', length: 100, nullable: true })
  referenceId: string | null;

  @CreateDateColumn({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;
}
