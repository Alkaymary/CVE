import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export type TopologyCanvasItemKind = 'text' | 'note' | 'rectangle' | 'ellipse' | 'image';
export type TopologyCanvasItemTone = 'neutral' | 'blue' | 'amber' | 'green' | 'red';

/** Persisted freeform items layered over the real infrastructure topology. */
@Entity('topology_canvas_items')
@Index('topology_canvas_items_created_at_idx', ['createdAt', 'id'])
export class TopologyCanvasItemEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'varchar', length: 20 })
  kind: TopologyCanvasItemKind;

  @Column({ type: 'text', default: '' })
  content: string;

  @Column({ type: 'float', default: 100 })
  x: number;

  @Column({ type: 'float', default: 100 })
  y: number;

  @Column({ type: 'float', default: 220 })
  width: number;

  @Column({ type: 'float', default: 140 })
  height: number;

  @Column({ type: 'varchar', length: 20, default: 'blue' })
  tone: TopologyCanvasItemTone;

  @Column({ name: 'image_data_url', type: 'text', nullable: true })
  imageDataUrl: string | null;

  @Column({ name: 'group_id', type: 'int', nullable: true })
  groupId: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
