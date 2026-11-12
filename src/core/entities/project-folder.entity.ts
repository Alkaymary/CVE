import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * A named group of projects inside one department, used to keep the project
 * rail navigable. Deleting a folder never deletes its projects; they become
 * ungrouped.
 */
@Entity('project_folders')
@Index('project_folders_workspace_name_uniq', ['workspaceId', 'name'], { unique: true })
export class ProjectFolderEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ type: 'varchar', length: 80 })
  name: string;

  /** Manual order inside the rail; ties fall back to the name. */
  @Column({ type: 'int', default: 0 })
  position: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
