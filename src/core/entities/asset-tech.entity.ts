import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { AssetEntity } from './asset.entity';

@Entity('asset_techs')
@Unique(['assetId', 'vendor', 'product'])
export class AssetTechEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;

  @ManyToOne(() => AssetEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: AssetEntity;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 200 })
  vendor: string;

  @Column({ type: 'varchar', length: 200 })
  product: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  version: string | null;

  @Column({ type: 'varchar', length: 20, default: 'tentative' })
  confidence: string;

  @Column({ type: 'boolean', default: true })
  matchable: boolean;

  @Column({ type: 'varchar', length: 200, nullable: true })
  icon: string | null;

  @CreateDateColumn({ name: 'detected_at', type: 'timestamptz' })
  detectedAt: Date;
}
