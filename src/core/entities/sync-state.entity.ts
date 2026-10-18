import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('sync_state')
export class SyncStateEntity {
  @PrimaryColumn({ type: 'varchar', length: 100 })
  key: string;

  @Column({ type: 'text' })
  value: string;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
