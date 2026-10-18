import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { AssetEntity } from './asset.entity';
import { CveEntity } from './cve.entity';

export enum VulnStatus {
  OPEN = 'open',
  TRIAGED = 'triaged',
  MITIGATED = 'mitigated',
  CLOSED = 'closed',
}

@Entity('asset_vulns')
@Unique(['assetId', 'cveId'])
export class AssetVulnEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;

  @ManyToOne(() => AssetEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: AssetEntity;

  @Index()
  @Column({ name: 'cve_id', type: 'int' })
  cveId: number;

  @ManyToOne(() => CveEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cve_id' })
  cve: CveEntity;

  @Column({ type: 'enum', enum: VulnStatus, default: VulnStatus.OPEN })
  status: VulnStatus;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
