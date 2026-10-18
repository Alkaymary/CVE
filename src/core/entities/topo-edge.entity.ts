import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('topo_edges')
@Index(['srcKind', 'srcId'])
@Index(['dstKind', 'dstId'])
export class TopoEdgeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'src_kind', type: 'varchar', length: 20 })
  srcKind: string;

  @Column({ name: 'src_id', type: 'int' })
  srcId: number;

  @Column({ name: 'dst_kind', type: 'varchar', length: 20 })
  dstKind: string;

  @Column({ name: 'dst_id', type: 'int' })
  dstId: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}