import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AssetEntity } from './asset.entity';

/**
 * One technology detection attempt on one asset (ADR-0033). Append-only: a run is
 * written once and never updated, so "when did this technology first appear" is a
 * question the history can always answer.
 */
@Entity('asset_detection_runs')
export class AssetDetectionRunEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;

  @ManyToOne(() => AssetEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: AssetEntity;

  @Column({ type: 'varchar', length: 16 })
  status: 'succeeded' | 'failed';

  @Column({ name: 'detected_count', type: 'int', default: 0 })
  detectedCount: number;

  @Column({ name: 'error_type', type: 'varchar', length: 60, nullable: true })
  errorType: string | null;

  @Column({ name: 'started_at', type: 'timestamptz', default: () => 'now()' })
  startedAt: Date;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;
}

/** A technology seen by one successful run. The current inventory is derived from these. */
@Entity('asset_tech_observations')
export class AssetTechObservationEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'run_id', type: 'int' })
  runId: number;

  @ManyToOne(() => AssetDetectionRunEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'run_id' })
  run: AssetDetectionRunEntity;

  @Index()
  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 200 })
  vendor: string;

  @Column({ type: 'varchar', length: 200 })
  product: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  version: string | null;

  @Column({ type: 'varchar', length: 20 })
  confidence: string;

  @Column({ name: 'observed_at', type: 'timestamptz', default: () => 'now()' })
  observedAt: Date;
}
