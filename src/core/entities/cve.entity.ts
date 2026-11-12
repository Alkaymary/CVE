import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CpeEntity } from './cpe.entity';
import { ReferenceEntity } from './reference.entity';

@Entity({ name: 'cves', schema: 'public' })
export class CveEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ name: 'cve_id', type: 'varchar', length: 32 })
  cveId: string;

  @Index()
  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'cvss_score', type: 'float', nullable: true })
  cvssScore: number | null;

  @Index()
  @Column({ type: 'varchar', length: 20, nullable: true })
  severity: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  vector: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  cwe: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  published: Date | null;

  @Index()
  @Column({ name: 'modified', type: 'timestamptz', nullable: true })
  modified: Date | null;

  /**
   * Which ingestion sources contributed to this record (nvd, cvefeed, redhat).
   * Merging is additive: a source enriches fields it fills rather than replacing
   * the record, and is recorded here so provenance is visible on the record.
   */
  @Column({ type: 'text', array: true, default: () => "'{}'::text[]" })
  sources: string[];

  @OneToMany(() => CpeEntity, (cpe) => cpe.cve, { cascade: true })
  cpes: CpeEntity[];

  @OneToMany(() => ReferenceEntity, (reference) => reference.cve, { cascade: true })
  references: ReferenceEntity[];
}
