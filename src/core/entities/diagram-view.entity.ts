import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DiagramEntity } from './diagram.entity';

/** One registered view of a published diagram's public link. */
@Entity('diagram_views')
export class DiagramViewEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'diagram_id', type: 'int' })
  diagramId: number;

  @ManyToOne(() => DiagramEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'diagram_id' })
  diagram: DiagramEntity;

  /** Anonymous per-browser token used to dedupe repeat views within a day. */
  @Column({ type: 'varchar', length: 40, nullable: true })
  viewer: string | null;

  @Index()
  @CreateDateColumn({ name: 'viewed_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  viewedAt: Date;
}