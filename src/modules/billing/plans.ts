/**
 * The plan catalog. This list seeds the `plans` table and stays as the fallback
 * for a database that predates the seed, so the free plan always exists.
 *
 * `null` on a limit means "unlimited". Counters marked "(30d)" are measured over
 * the last 30 days; the others are current totals.
 */
export type PlanCode = string;

export interface PlanLimits {
  maxWorkspaces: number | null;
  maxAssets: number | null;
  maxFindings: number | null;
  maxMembers: number | null;
  /** Vulnerability scans (detection runs) per 30 days. */
  maxScans: number | null;
  /** SMTP servers a workspace may configure. */
  maxSmtpServers: number | null;
  /** Outbound email deliveries per 30 days. */
  maxEmailSends: number | null;
}

export interface Plan {
  code: PlanCode;
  name: string;
  priceMonthly: number;
  currency: string;
  /** True when the price is negotiated instead of published. */
  custom: boolean;
  /** Free trial length applied when a workspace subscribes to this plan. */
  trialDays: number;
  /** False hides the plan from new workspace assignments. */
  active: boolean;
  limits: PlanLimits;
  features: string[];
}

/** The limit keys, in display order, shared by the service and the console UI. */
export const LIMIT_KEYS = [
  'maxWorkspaces',
  'maxAssets',
  'maxFindings',
  'maxMembers',
  'maxScans',
  'maxSmtpServers',
  'maxEmailSends',
] as const;

export type LimitKey = (typeof LIMIT_KEYS)[number];

export const PLANS: readonly Plan[] = [
  {
    code: 'free',
    name: 'Free',
    priceMonthly: 0,
    currency: 'USD',
    custom: false,
    trialDays: 0,
    active: true,
    limits: {
      maxWorkspaces: 1,
      maxAssets: 100,
      maxFindings: 500,
      maxMembers: 3,
      maxScans: 200,
      maxSmtpServers: 1,
      maxEmailSends: 500,
    },
    features: ['single-workspace', 'findings', 'audit'],
  },
  {
    code: 'pro',
    name: 'Pro',
    priceMonthly: 49,
    currency: 'USD',
    custom: false,
    trialDays: 14,
    active: true,
    limits: {
      maxWorkspaces: 5,
      maxAssets: 2_500,
      maxFindings: 25_000,
      maxMembers: 25,
      maxScans: 5_000,
      maxSmtpServers: 5,
      maxEmailSends: 20_000,
    },
    features: ['multi-workspace', 'webhooks', 'email-delivery', 'reports'],
  },
  {
    code: 'enterprise',
    name: 'Enterprise',
    priceMonthly: 0,
    currency: 'USD',
    custom: true,
    trialDays: 30,
    active: true,
    limits: {
      maxWorkspaces: null,
      maxAssets: null,
      maxFindings: null,
      maxMembers: null,
      maxScans: null,
      maxSmtpServers: null,
      maxEmailSends: null,
    },
    features: ['sso', 'white-label', 'on-prem', 'sla'],
  },
];

export function isPlanCode(value: string): value is PlanCode {
  return PLANS.some((plan) => plan.code === value);
}

export function planByCode(code: string): Plan | null {
  return PLANS.find((plan) => plan.code === code) ?? null;
}

/** The plan a workspace has before anyone assigns one. */
export function defaultPlan(): Plan {
  const free = planByCode('free');
  if (!free) throw new Error('The free plan is missing from the catalog');
  return free;
}
