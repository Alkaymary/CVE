import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CveEntity } from './cve.entity';

@Entity({ name: 'references', schema: 'public' })
@Index(['cveId', 'dedupKey'], { unique: true })
export class ReferenceEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Hash of the (source, url) pair. See `CpeEntity.dedupKey` for why this is a
   * hash column instead of a plain unique index over the value columns.
   */
  @Column({ name: 'dedup_key', type: 'varchar', length: 64 })
  dedupKey: string;

  @Index()
  @Column({ name: 'cve_id', type: 'int' })
  cveId: number;

  @ManyToOne(() => CveEntity, (cve) => cve.references, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cve_id' })
  cve: CveEntity;

  @Column({ type: 'varchar', length: 2000 })
  url: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  source: string | null;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[] | null;
}
