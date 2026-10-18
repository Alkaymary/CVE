import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { ScanCoverage, ScanFinding, ScanProfile, ScanStatus } from './dast.types';

@Entity('scan_profiles')
@Index(['assetId', 'name'], { unique: true })
export class ScanProfileEntity {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'asset_id', type: 'int' }) assetId: number;
  @ManyToOne(() => AssetEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' }) asset: AssetEntity;
  @Column({ type: 'varchar', length: 100 }) name: string;
  @Column({ type: 'jsonb' }) settings: ScanProfile;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}

@Entity('scan_runs')
@Index(['assetId', 'createdAt'])
export class ScanRunEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column({ name: 'asset_id', type: 'int' }) assetId: number;
  @ManyToOne(() => AssetEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' }) asset: AssetEntity;
  @Column({ name: 'target_url', type: 'text' }) targetUrl: string;
  @Column({ type: 'varchar', length: 20, default: 'queued' }) status: ScanStatus;
  @Column({ type: 'jsonb' }) profile: ScanProfile;
  @Column({ name: 'cancel_requested', type: 'boolean', default: false }) cancelRequested: boolean;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) coverage: ScanCoverage;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) tools: Record<string, string>;
  @Column({ name: 'technology_snapshot', type: 'jsonb', default: () => "'[]'::jsonb" }) technologySnapshot: unknown[];
  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" }) findings: ScanFinding[];
  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" }) warnings: string[];
  @Column({ type: 'text', nullable: true }) error: string | null;
  @Column({ name: 'started_at', type: 'timestamptz', nullable: true }) startedAt: Date | null;
  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true }) finishedAt: Date | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
