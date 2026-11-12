import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { WorkspacesService } from '../workspaces/workspaces.service';
import { BILLING_PROVIDER, BillingProvider } from './billing.provider';
import { EntitlementViolation, Usage, evaluateEntitlements } from './entitlements';
import { PlanEntity } from './plan.entity';
import {
  LIMIT_KEYS,
  LimitKey,
  PLANS,
  Plan,
  PlanCode,
  PlanLimits,
  defaultPlan,
  planByCode,
} from './plans';
import { SubscriptionStatus, WorkspaceSubscriptionEntity } from './workspace-subscription.entity';

const PERIOD_MS = 30 * 24 * 60 * 60 * 1000;
const EMPTY_LIMITS: PlanLimits = {
  maxWorkspaces: null,
  maxAssets: null,
  maxFindings: null,
  maxMembers: null,
  maxScans: null,
  maxSmtpServers: null,
  maxEmailSends: null,
};
const LIMIT_CEILING = 1_000_000_000;

export interface SubscriptionView {
  workspaceId: number;
  workspaceName: string;
  planCode: PlanCode;
  planName: string;
  status: SubscriptionStatus;
  provider: string;
  periodStart: Date | null;
  periodEnd: Date | null;
  /** False when the workspace has no row and is running on the implicit free plan. */
  assigned: boolean;
}

export interface WorkspaceUsageView {
  workspaceId: number;
  workspaceName: string;
  planCode: PlanCode;
  usage: Usage;
  limits: PlanLimits;
  allowed: boolean;
  violations: EntitlementViolation[];
}

export interface UsageReport {
  generatedAt: Date;
  totals: Usage;
  workspaces: WorkspaceUsageView[];
}

export interface CreatePlanInput {
  code: string;
  name: string;
  priceMonthly?: number;
  currency?: string;
  custom?: boolean;
  features?: string[];
  limits?: Record<string, unknown>;
}

/**
 * Plans, subscriptions and usage for the platform console.
 *
 * Plans live in the database so an operator can create and tune them; the
 * catalog in `plans.ts` seeds the table and covers a database that predates the
 * seed. Usage is measured from live tenant data on every read.
 */
@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(WorkspaceSubscriptionEntity)
    private readonly subscriptionsRepo: Repository<WorkspaceSubscriptionEntity>,
    @InjectRepository(PlanEntity)
    private readonly plansRepo: Repository<PlanEntity>,
    private readonly workspaces: WorkspacesService,
    private readonly audit: AuditService,
    @Inject(BILLING_PROVIDER) private readonly provider: BillingProvider,
    @Inject(DataSource) private readonly db: DataSource,
  ) {}

  async plans(): Promise<Plan[]> {
    const rows = await this.plansRepo.find();
    const byCode = new Map(rows.map((row) => [row.code, toPlan(row)]));
    for (const plan of PLANS) {
      if (!byCode.has(plan.code)) byCode.set(plan.code, { ...plan });
    }
    return [...byCode.values()].sort(
      (a, b) => a.priceMonthly - b.priceMonthly || a.name.localeCompare(b.name),
    );
  }

  /** Creates a custom plan; the code becomes the immutable identifier. */
  async createPlan(input: CreatePlanInput, actor: { id: number; username: string }): Promise<Plan> {
    const code = String(input.code ?? '').trim().toLowerCase();
    if (!/^[a-z][a-z0-9-]{1,30}$/.test(code)) {
      throw new BadRequestException(
        'Plan code must be 2-31 characters: lowercase letters, digits or dashes, starting with a letter',
      );
    }
    if (await this.plansRepo.findOne({ where: { code } })) {
      throw new ConflictException(`A plan with code ${code} already exists`);
    }
    const name = String(input.name ?? '').trim();
    if (!name || name.length > 60) {
      throw new BadRequestException('Plan name is required (max 60 characters)');
    }
    const price = input.priceMonthly ?? 0;
    if (!Number.isInteger(price) || price < 0 || price > LIMIT_CEILING) {
      throw new BadRequestException('Price must be a non-negative integer');
    }
    const limits = BillingService.validateLimits(input.limits ?? {});
    const features = Array.isArray(input.features)
      ? input.features.map((feature) => String(feature).slice(0, 60)).slice(0, 20)
      : [];

    const row = this.plansRepo.create({
      code,
      name,
      priceMonthly: price,
      currency: (input.currency ?? 'USD').slice(0, 8) || 'USD',
      custom: Boolean(input.custom),
      features,
      limits,
      active: true,
    });
    const saved = await this.plansRepo.save(row);

    await this.audit.record({
      workspaceId: null,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.plan_created',
      targetType: 'plan',
      targetLabel: code,
      metadata: { code, name, priceMonthly: price },
    });

    return toPlan(saved);
  }

  async subscriptions(): Promise<SubscriptionView[]> {
    const [overview, rows, planMap] = await Promise.all([
      this.workspaces.overview(),
      this.subscriptionsRepo.find(),
      this.planMap(),
    ]);
    const byWorkspace = new Map(rows.map((row) => [row.workspaceId, row]));
    return overview.map((workspace) => {
      const row = byWorkspace.get(workspace.id);
      const plan = (row ? planMap.get(row.planCode) : null) ?? defaultPlan();
      return {
        workspaceId: workspace.id,
        workspaceName: workspace.name,
        planCode: plan.code,
        planName: plan.name,
        status: row?.status ?? 'active',
        provider: row?.provider ?? this.provider.name,
        periodStart: row?.periodStart ?? null,
        periodEnd: row?.periodEnd ?? null,
        assigned: Boolean(row),
      };
    });
  }

  async assign(
    workspaceId: number,
    planCode: string,
    actor: { id: number; username: string },
  ): Promise<SubscriptionView> {
    const plan = await this.findPlan(planCode);
    if (!plan) {
      throw new BadRequestException(`Unknown or inactive plan: ${planCode}`);
    }
    if (!(await this.workspaces.exists(workspaceId))) {
      throw new NotFoundException(`Workspace ${workspaceId} not found`);
    }

    const now = new Date();
    const periodEnd = new Date(now.getTime() + PERIOD_MS);
    let row = await this.subscriptionsRepo.findOne({ where: { workspaceId } });
    if (!row) {
      row = this.subscriptionsRepo.create({
        workspaceId,
        planCode: plan.code,
        status: 'active',
        provider: this.provider.name,
        externalId: null,
        periodStart: now,
        periodEnd,
      });
    } else {
      row.planCode = plan.code;
      row.status = 'active';
      row.periodStart = now;
      row.periodEnd = periodEnd;
    }
    const saved = await this.subscriptionsRepo.save(row);

    await this.audit.record({
      workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.plan_assigned',
      targetType: 'workspace',
      targetId: workspaceId,
      metadata: { planCode: plan.code, provider: this.provider.name },
    });

    const overview = await this.workspaces.overview();
    const workspace = overview.find((item) => item.id === workspaceId);
    return {
      workspaceId,
      workspaceName: workspace?.name ?? '',
      planCode: plan.code,
      planName: plan.name,
      status: saved.status,
      provider: saved.provider,
      periodStart: saved.periodStart,
      periodEnd: saved.periodEnd,
      assigned: true,
    };
  }

  /**
   * Saves limit overrides for one plan. Only known keys are accepted; a `null`
   * value means unlimited and an absent key keeps the current value.
   */
  async setLimits(
    planCode: string,
    limits: Record<string, unknown>,
    actor: { id: number; username: string },
  ): Promise<Plan> {
    const row = await this.plansRepo.findOne({ where: { code: planCode } });
    if (!row) throw new NotFoundException(`Plan ${planCode} not found`);
    const clean = BillingService.validateLimits(limits ?? {});
    if (Object.keys(clean).length === 0) {
      throw new BadRequestException('No limits were provided');
    }

    row.limits = { ...(row.limits ?? {}), ...clean };
    const saved = await this.plansRepo.save(row);

    await this.audit.record({
      workspaceId: null,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.plan_limits_updated',
      targetType: 'plan',
      targetLabel: planCode,
      metadata: { planCode, limits: clean },
    });

    return toPlan(saved);
  }

  async usage(): Promise<UsageReport> {
    const [overview, rows, planMap] = await Promise.all([
      this.workspaces.overview(),
      this.subscriptionsRepo.find(),
      this.planMap(),
    ]);
    const byWorkspace = new Map(rows.map((row) => [row.workspaceId, row]));

    const workspaces: WorkspaceUsageView[] = await Promise.all(overview.map(async (workspace) => {
      const row = byWorkspace.get(workspace.id);
      const plan = (row ? planMap.get(row.planCode) : null) ?? defaultPlan();
      const usage: Usage = {
        workspaces: 1,
        assets: workspace.assetCount,
        findings: workspace.findings,
        members: workspace.userCount,
        scans: await this.countScans(workspace.id, workspace.schemaName),
        smtpServers: await this.countSmtpServers(workspace.id),
        emailSends: await this.countEmailSends(workspace.id),
      };
      const result = evaluateEntitlements(plan, usage);
      return {
        workspaceId: workspace.id,
        workspaceName: workspace.name,
        planCode: plan.code,
        usage,
        limits: plan.limits,
        allowed: result.allowed,
        violations: result.violations,
      };
    }));

    const totals: Usage = {
      workspaces: overview.length,
      assets: overview.reduce((sum, item) => sum + item.assetCount, 0),
      findings: overview.reduce((sum, item) => sum + item.findings, 0),
      members: overview.reduce((sum, item) => sum + item.userCount, 0),
      scans: workspaces.reduce((sum, item) => sum + item.usage.scans, 0),
      smtpServers: workspaces.reduce((sum, item) => sum + item.usage.smtpServers, 0),
      emailSends: workspaces.reduce((sum, item) => sum + item.usage.emailSends, 0),
    };

    return { generatedAt: new Date(), totals, workspaces };
  }

  /** Usage and limits for one workspace (used by write-time enforcement). */
  async usageFor(workspaceId: number): Promise<WorkspaceUsageView | null> {
    const overview = await this.workspaces.overview();
    const workspace = overview.find((item) => item.id === workspaceId);
    if (!workspace) return null;

    const [row, planMap] = await Promise.all([
      this.subscriptionsRepo.findOne({ where: { workspaceId } }),
      this.planMap(),
    ]);
    const plan = (row ? planMap.get(row.planCode) : null) ?? defaultPlan();
    const usage: Usage = {
      workspaces: 1,
      assets: workspace.assetCount,
      findings: workspace.findings,
      members: workspace.userCount,
      scans: await this.countScans(workspace.id, workspace.schemaName),
      smtpServers: await this.countSmtpServers(workspace.id),
      emailSends: await this.countEmailSends(workspace.id),
    };
    const result = evaluateEntitlements(plan, usage);
    return {
      workspaceId: workspace.id,
      workspaceName: workspace.name,
      planCode: plan.code,
      usage,
      limits: plan.limits,
      allowed: result.allowed,
      violations: result.violations,
    };
  }

  /** Validates a partial limits document; throws on an unknown key or bad value. */
  private static validateLimits(input: Record<string, unknown>): Partial<PlanLimits> {
    const clean: Partial<PlanLimits> = {};
    for (const [key, value] of Object.entries(input ?? {})) {
      if (!(LIMIT_KEYS as readonly string[]).includes(key)) {
        throw new BadRequestException(`Unknown limit: ${key}`);
      }
      if (value === null) {
        clean[key as LimitKey] = null;
        continue;
      }
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > LIMIT_CEILING) {
        throw new BadRequestException(`Limit ${key} must be a non-negative integer or null`);
      }
      clean[key as LimitKey] = value;
    }
    return clean;
  }

  /** Active plans by code, with the catalog filling any gap. */
  private async planMap(): Promise<Map<string, Plan>> {
    const rows = await this.plansRepo.find();
    const map = new Map(rows.filter((row) => row.active).map((row) => [row.code, toPlan(row)]));
    for (const plan of PLANS) {
      if (!map.has(plan.code)) map.set(plan.code, { ...plan });
    }
    return map;
  }

  private async findPlan(planCode: string): Promise<Plan | null> {
    const row = await this.plansRepo.findOne({ where: { code: planCode } });
    if (row) return row.active ? toPlan(row) : null;
    return planByCode(planCode) ?? null;
  }

  /** Detection runs in the last 30 days, from the tenant schema or the public fallback. */
  private async countScans(workspaceId: number, schemaName: string | null): Promise<number> {
    try {
      const rows = schemaName
        ? await this.db.query(
          `SELECT count(*)::int AS count FROM "${schemaName}".asset_detection_runs
            WHERE started_at >= now() - interval '30 days'`,
        )
        : await this.db.query(
          `SELECT count(*)::int AS count FROM public.asset_detection_runs
            WHERE workspace_id = $1 AND started_at >= now() - interval '30 days'`,
          [workspaceId],
        );
      return Number(rows?.[0]?.count ?? 0);
    } catch {
      return 0;
    }
  }

  private async countSmtpServers(workspaceId: number): Promise<number> {
    try {
      const rows = await this.db.query(
        `SELECT count(*)::int AS count FROM workspace_smtp_servers WHERE workspace_id = $1 AND active`,
        [workspaceId],
      );
      return Number(rows?.[0]?.count ?? 0);
    } catch {
      return 0;
    }
  }

  /** Email deliveries in the last 30 days, joined through the email subscription. */
  private async countEmailSends(workspaceId: number): Promise<number> {
    try {
      const rows = await this.db.query(
        `SELECT count(*)::int AS count
           FROM delivery_outbox o
           JOIN email_subscriptions s ON s.id = o.subscription_id
          WHERE o.channel = 'email' AND s.workspace_id = $1
            AND o.created_at >= now() - interval '30 days'`,
        [workspaceId],
      );
      return Number(rows?.[0]?.count ?? 0);
    } catch {
      return 0;
    }
  }
}

function toPlan(row: PlanEntity): Plan {
  const base = planByCode(row.code)?.limits ?? EMPTY_LIMITS;
  return {
    code: row.code,
    name: row.name,
    priceMonthly: row.priceMonthly,
    currency: row.currency,
    custom: row.custom,
    features: Array.isArray(row.features) ? row.features : [],
    limits: mergeLimits(base, row.limits),
  };
}

/** Catalog limits overlaid with saved overrides; an absent key keeps the base. */
function mergeLimits(base: PlanLimits, overrides?: Partial<PlanLimits> | null): PlanLimits {
  const merged = { ...base };
  if (!overrides) return merged;
  for (const key of LIMIT_KEYS) {
    if (key in overrides) merged[key] = overrides[key] ?? null;
  }
  return merged;
}
