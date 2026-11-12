import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/** One identity card per workspace, pinned to the infrastructure canvas viewport. */
@Entity('topology_canvas_settings')
export class TopologyCanvasSettingsEntity {
  @PrimaryColumn({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ type: 'varchar', length: 200, default: 'Infrastructure' })
  name: string;

  @Column({ name: 'representation_name', type: 'varchar', length: 200, default: 'Security infrastructure' })
  representationName: string;

  @Column({ name: 'logo_data_url', type: 'text', nullable: true })
  logoDataUrl: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
