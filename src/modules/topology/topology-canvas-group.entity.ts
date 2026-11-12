import { CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, Column, Index } from 'typeorm';

@Entity('topology_canvas_groups')
@Index('topology_canvas_groups_name_idx', ['name'])
export class TopologyCanvasGroupEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
