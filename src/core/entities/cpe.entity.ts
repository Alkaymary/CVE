import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CveEntity } from './cve.entity';

@Entity({ name: 'cpes', schema: 'public' })
@Index(['vendor', 'product'])
@Index(['cveId', 'dedupKey'], { unique: true })
export class CpeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Hash of the CPE tuple, maintained by `cpeIdentity()` in `nvd.mapper.ts`.
   *
   * A plain unique index over the value columns cannot express this: the
   * version-range columns are nullable, and Postgres treats NULLs as distinct
   * in unique indexes, so two byte-identical rows with NULL bounds would both
   * be accepted. This column makes the guarantee enforceable by the DB.
   *
   * It is a hash rather than the joined tuple on purpose -- a btree unique
   * index over 3.2M rows of ~1KB keys would run to gigabytes.
   */
  @Column({ name: 'dedup_key', type: 'varchar', length: 64 })
  dedupKey: string;

  @Index()
  @Column({ name: 'cve_id', type: 'int' })
  cveId: number;

  @ManyToOne(() => CveEntity, (cve) => cve.cpes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cve_id' })
  cve: CveEntity;

  @Column({ type: 'varchar', length: 10 })
  part: string;

  @Column({ type: 'varchar', length: 200 })
  vendor: string;

  @Column({ type: 'varchar', length: 200 })
  product: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  version: string | null;

  @Column({ name: 'version_start_including', type: 'varchar', length: 200, nullable: true })
  versionStartIncluding: string | null;

  @Column({ name: 'version_start_excluding', type: 'varchar', length: 200, nullable: true })
  versionStartExcluding: string | null;

  @Column({ name: 'version_end_including', type: 'varchar', length: 200, nullable: true })
  versionEndIncluding: string | null;

  @Column({ name: 'version_end_excluding', type: 'varchar', length: 200, nullable: true })
  versionEndExcluding: string | null;

  @Column({ type: 'boolean', default: true })
  vulnerable: boolean;
}
