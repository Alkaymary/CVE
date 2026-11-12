import type { Plan, PlanLimits } from './plans';

/** A workspace's measured footprint. Never estimated. */
export interface Usage {
  workspaces: number;
  assets: number;
  findings: number;
  members: number;
  /** Detection runs started in the last 30 days. */
  scans: number;
  /** SMTP servers configured for the workspace. */
  smtpServers: number;
  /** Email deliveries created in the last 30 days. */
  emailSends: number;
}

export interface EntitlementViolation {
  metric: keyof Usage;
  used: number;
  limit: number;
}

export interface EntitlementResult {
  allowed: boolean;
  violations: EntitlementViolation[];
}

/** Which plan limit governs which usage metric. */
export const LIMIT_FOR: Record<keyof Usage, keyof PlanLimits> = {
  workspaces: 'maxWorkspaces',
  assets: 'maxAssets',
  findings: 'maxFindings',
  members: 'maxMembers',
  scans: 'maxScans',
  smtpServers: 'maxSmtpServers',
  emailSends: 'maxEmailSends',
};

/**
 * Compare measured usage with a plan's limits. A metric is over its limit only
 * when it strictly exceeds it — exactly at the limit is still allowed.
 */
export function evaluateEntitlements(plan: Plan, usage: Usage): EntitlementResult {
  const violations: EntitlementViolation[] = [];
  for (const metric of Object.keys(LIMIT_FOR) as Array<keyof Usage>) {
    const limit = plan.limits[LIMIT_FOR[metric]];
    if (limit !== null && usage[metric] > limit) {
      violations.push({ metric, used: usage[metric], limit });
    }
  }
  return { allowed: violations.length === 0, violations };
}
