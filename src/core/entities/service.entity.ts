import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ContainerEntity } from './container.entity';

@Entity('services')
@Index(['containerId'])
export class ServiceEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'container_id', type: 'int' })
  containerId: number;

  @ManyToOne(() => ContainerEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'container_id' })
  container: ContainerEntity;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ name: 'workspace_id', type: 'int', nullable: true })
  workspaceId: number | null;

  @Column({ type: 'int', default: 0 })
  position: number;

  @Column({ type: 'float', default: 0 })
  x: number;

  @Column({ type: 'float', default: 0 })
  y: number;

  @Column({ type: 'float', default: 240 })
  width: number;

  @Column({ type: 'float', default: 140 })
  height: number;

  @Column({ name: 'display_scope', type: 'varchar', length: 20, default: 'descendants' })
  displayScope: 'self' | 'descendants';

  @Column({ name: 'group_id', type: 'int', nullable: true })
  groupId: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
