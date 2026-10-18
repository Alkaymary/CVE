import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum AssetStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

@Entity('assets')
export class AssetEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Index()
  @Column({ type: 'varchar', length: 200, nullable: true })
  vendor: string | null;

  @Index()
  @Column({ type: 'varchar', length: 200, nullable: true })
  product: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  version: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  url: string | null;

  @Index()
  @Column({ name: 'service_id', type: 'int', nullable: true })
  serviceId: number | null;

  @Index()
  @Column({ name: 'task_id', type: 'int', nullable: true })
  taskId: number | null;

  @Column({ type: 'int', default: 0 })
  position: number;

  @Column({ type: 'varchar', length: 20, default: 'medium' })
  criticality: string;

  /**
   * Lifecycle state. A suspended asset keeps its findings and history but is
   * excluded from matching and from every exposure aggregate — see ADR 0003.
   * Defaulting at the column level means existing rows read as ACTIVE without
   * a backfill, and a row can never be inserted without a state.
   */
  @Index()
  @Column({ type: 'varchar', length: 20, default: AssetStatus.ACTIVE })
  status: AssetStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
