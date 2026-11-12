import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

/** Roles a platform account can hold inside one project. */
export const PROJECT_MEMBER_ROLES = ['admin', 'manager', 'analyst', 'viewer'] as const;
export type ProjectMemberRole = (typeof PROJECT_MEMBER_ROLES)[number];

/**
 * A platform user working on a project. The department membership still decides
 * what the account may do; this row narrows it to one project and never widens it.
 */
@Entity('project_members')
@Unique('project_members_project_user_uniq', ['projectId', 'userId'])
export class ProjectMemberEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'project_id', type: 'int' })
  projectId: number;

  @Index()
  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @Column({ type: 'varchar', length: 16, default: 'viewer' })
  role: ProjectMemberRole;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
