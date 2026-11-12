import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('containers')
export class ContainerEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'float', default: 0 })
  x: number;

  @Column({ type: 'float', default: 0 })
  y: number;

  @Column({ type: 'float', default: 260 })
  width: number;

  @Column({ type: 'float', default: 150 })
  height: number;

  @Column({ name: 'display_scope', type: 'varchar', length: 20, default: 'descendants' })
  displayScope: 'self' | 'children' | 'descendants';

  @Column({ name: 'group_id', type: 'int', nullable: true })
  groupId: number | null;

  @Column({ type: 'int', default: 0 })
  position: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
