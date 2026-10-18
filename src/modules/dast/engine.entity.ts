import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { EngineKey, EngineRunStatus } from './engine.types';

@Entity('dast_engine_runs')
@Index(['scanRunId', 'engineKey'], { unique: true })
export class EngineRunEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column({ name: 'scan_run_id', type: 'uuid' }) scanRunId: string;
  @Column({ name: 'engine_key', type: 'varchar', length: 40 }) engineKey: EngineKey;
  @Column({ type: 'varchar', length: 20, default: 'queued' }) status: EngineRunStatus;
  @Column({ name: 'findings_count', type: 'int', default: 0 }) findingsCount: number;
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" }) details: Record<string, unknown>;
  @Column({ type: 'text', nullable: true }) reason: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
