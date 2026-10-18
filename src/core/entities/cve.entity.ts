import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CpeEntity } from './cpe.entity';
import { ReferenceEntity } from './reference.entity';

@Entity('cves')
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

  @OneToMany(() => CpeEntity, (cpe) => cpe.cve, { cascade: true })
  cpes: CpeEntity[];

  @OneToMany(() => ReferenceEntity, (reference) => reference.cve, { cascade: true })
  references: ReferenceEntity[];
}
