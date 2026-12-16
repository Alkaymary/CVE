import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import type { PlanLimits } from './plans';

/**
 * A frozen snapshot of a plan. When an operator edits a plan, a new version is
 * written and existing subscriptions keep the version they were sold on, so a
 * price or limit change never rewrites an active contract.
 */
@Entity('plan_versions')
export class PlanVersionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'plan_code', type: 'varchar', length: 32 })
  planCode: string;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  limits: PlanLimits;

  @Column({ name: 'price_monthly', type: 'int', default: 0 })
  priceMonthly: number;

  @Column({ type: 'varchar', length: 8, default: 'USD' })
  currency: string;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  features: string[];

  @Column({ name: 'trial_days', type: 'int', default: 0 })
  trialDays: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
