import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { BillingService } from './billing.service';
import { LIMIT_FOR } from './entitlements';
import type { Usage } from './entitlements';

/**
 * Refuses a write that would push a workspace past its plan.
 *
 * The check is read-only and runs before the caller opens its transaction, so a
 * rejection leaves nothing behind. `402 Payment Required` is the honest status:
 * the request is well-formed, the plan simply does not cover it.
 */
@Injectable()
export class EntitlementsService {
  constructor(private readonly billing: BillingService) {}

  async assert(
    workspaceId: number | null | undefined,
    metric: keyof Usage,
    adding = 1,
  ): Promise<void> {
    // No department context (platform work) is not limited here.
    if (!workspaceId) return;
    const report = await this.billing.usageFor(workspaceId);
    if (!report) return;

    const limit = report.limits[LIMIT_FOR[metric]];
    if (limit === null) return;

    const used = report.usage[metric];
    if (used + adding > limit) {
      throw new HttpException(
        {
          statusCode: HttpStatus.PAYMENT_REQUIRED,
          error: 'Plan limit reached',
          message:
            `The ${report.planCode} plan allows ${limit} ${metricLabel(metric)}, ` +
            `and this workspace already uses ${used}. Upgrade the plan to continue.`,
          metric,
          limit,
          used,
          planCode: report.planCode,
        },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }
  }
}

function metricLabel(metric: keyof Usage): string {
  const labels: Record<keyof Usage, string> = {
    workspaces: 'workspaces',
    assets: 'assets',
    findings: 'findings',
    members: 'members',
    scans: 'scans per 30 days',
    smtpServers: 'SMTP servers',
    emailSends: 'email sends per 30 days',
  };
  return labels[metric];
}
