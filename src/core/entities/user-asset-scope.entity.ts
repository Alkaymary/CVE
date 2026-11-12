import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

/** One direct asset grant for a scoped account. */
@Entity('user_asset_scopes')
@Unique('user_asset_scopes_user_workspace_asset_uniq', ['userId', 'workspaceId', 'assetId'])
export class UserAssetScopeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  /** Department the grant belongs to, so a grant never leaks across tenants. */
  @Index()
  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Index()
  @Column({ name: 'asset_id', type: 'int' })
  assetId: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
