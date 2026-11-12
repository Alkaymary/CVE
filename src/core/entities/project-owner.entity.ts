import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

/** Links a contact from the department registry to a project. */
@Entity('project_owners')
@Unique('project_owners_project_person_uniq', ['projectId', 'personId'])
export class ProjectOwnerEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'project_id', type: 'int' })
  projectId: number;

  @Index()
  @Column({ name: 'person_id', type: 'int' })
  personId: number;

  /** Exactly one primary owner per project; enforced in the service. */
  @Column({ name: 'is_primary', type: 'boolean', default: false })
  isPrimary: boolean;

  /**
   * When true, this owner's contact email receives finding-on-asset alerts.
   * Defaults to true so existing owners keep receiving mail until a manager opts them out.
   */
  @Column({ name: 'receives_finding_alerts', type: 'boolean', default: true })
  receivesFindingAlerts: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
