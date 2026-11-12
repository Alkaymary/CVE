import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** Business, technical or security contact. A person is not a platform account. */
export const PERSON_OWNER_TYPES = ['business', 'technical', 'security'] as const;
export const PERSON_CONTACT_PREFERENCES = ['email', 'phone'] as const;

/** A department's contact registry. Owners of projects and assets point here. */
@Entity('people')
export class PersonEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'workspace_id', type: 'int' })
  workspaceId: number;

  @Column({ name: 'full_name', type: 'varchar', length: 160 })
  fullName: string;

  @Column({ name: 'personal_phone', type: 'varchar', length: 40, nullable: true })
  personalPhone: string | null;

  @Column({ name: 'work_phone', type: 'varchar', length: 40, nullable: true })
  workPhone: string | null;

  @Column({ type: 'varchar', length: 320, nullable: true })
  email: string | null;

  @Column({ name: 'job_title', type: 'varchar', length: 120, nullable: true })
  jobTitle: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  department: string | null;

  @Column({ name: 'owner_type', type: 'varchar', length: 20, default: 'business' })
  ownerType: (typeof PERSON_OWNER_TYPES)[number];

  @Column({ type: 'text', nullable: true })
  responsibility: string | null;

  @Column({ name: 'contact_preference', type: 'varchar', length: 20, default: 'email' })
  contactPreference: (typeof PERSON_CONTACT_PREFERENCES)[number];

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
