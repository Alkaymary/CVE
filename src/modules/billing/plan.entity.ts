import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { PlanLimits } from './plans';

/**
 * A plan row. The catalog in `plans.ts` is the seed and the fallback; the
 * database row is the live value once an operator edits or creates a plan.
 */
@Entity('plans')
export class PlanEntity {
  @PrimaryColumn({ type: 'varchar', length: 32 })
  code: string;

  @Column({ type: 'varchar', length: 60 })
  name: string;

  @Column({ name: 'price_monthly', type: 'int', default: 0 })
  priceMonthly: number;

  @Column({ type: 'varchar', length: 8, default: 'USD' })
  currency: string;

  @Column({ type: 'boolean', default: false })
  custom: boolean;

  /** Free trial length applied when a workspace subscribes to this plan. */
  @Column({ name: 'trial_days', type: 'int', default: 0 })
  trialDays: number;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  features: string[];

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  limits: Partial<PlanLimits>;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
