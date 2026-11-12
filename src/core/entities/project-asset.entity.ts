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
import { ProjectEntity } from './project.entity';

/**
 * The project-to-asset link (ADR-0033). It is the target of the many-to-many
 * relation in ADR-0019; `assets.project_id` stays as the transitional mirror until
 * the backfill has run and every reader moved here.
 */
@Entity('project_assets')
@Unique('project_assets_project_asset_uniq', ['projectId', 'assetId'])
export class ProjectAssetEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'project_id', type: 'int' })
  projectId: number;

  @ManyToOne(() => ProjectEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntity;

  @Index()
  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;

  @ManyToOne(() => AssetEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: AssetEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
