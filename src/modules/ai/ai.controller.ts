import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { CvesService } from '../cves/cves.service';
import { AiService, CveAiResult, CvePythonPoc, ReportLang } from './ai.service';
import { buildCveReportDocx } from './cve-report-docx';
import {
  AssetCveScanResult,
  AssetScanResult,
  AssetVerifyResult,
  CveVerifyPlan,
  CveVerifyService,
} from './cve-verify.service';
import { ConsoleAccess, Permissions } from '../auth/decorators';
import { ScopeViewer, UserScopeService } from '../auth/user-scope.service';
import { AuditEventService } from '../audit/audit-event.service';

export interface CveVerifyResponse {
  plan: CveVerifyPlan;
  results: AssetVerifyResult[];
  generatedAt: string;
}

@Controller('ai')
export class AiController {
  constructor(
    private readonly ai: AiService,
    private readonly cves: CvesService,
    private readonly verify: CveVerifyService,
    private readonly scope: UserScopeService,
    private readonly auditEvents: AuditEventService,
  ) {}

  @ConsoleAccess()
  @Get('status')
  async status(): Promise<{ configured: boolean }> {
    return { configured: await this.ai.isConfigured() };
  }

  /**
   * DeepSeek behaviour review for an operator's audit timeline in a period.
   * Loads events server-side; requires audit:view + ai:use.
   */
  @ConsoleAccess()
  @Permissions('audit:view', 'ai:use')
  @Post('audit/users/:userId/behaviour')
  async analyseUserBehaviour(
    @Param('userId', ParseIntPipe) userId: number,
    @Body()
    body: {
      workspaceId?: number | null;
      from?: string | null;
      to?: string | null;
      lang?: 'ar' | 'en';
      limit?: number;
    } = {},
  ) {
    const from =
      body.from && !Number.isNaN(Date.parse(body.from))
        ? new Date(body.from).toISOString()
        : undefined;
    const to =
      body.to && !Number.isNaN(Date.parse(body.to))
        ? new Date(body.to).toISOString()
        : undefined;
    const take = Math.min(Math.max(Number(body.limit) || 120, 1), 200);
    const workspaceId =
      body.workspaceId == null || Number.isNaN(Number(body.workspaceId))
        ? null
        : Number(body.workspaceId);
    const [chained, observed, counts] = await Promise.all([
      this.auditEvents.list({
        workspaceId,
        actorUserId: userId,
        integrity: 'chained',
        limit: take,
        from,
        to,
      }),
      this.auditEvents.list({
        workspaceId,
        actorUserId: userId,
        integrity: 'observed',
        limit: take,
        from,
        to,
      }),
      this.auditEvents.countByActor(workspaceId, userId, false, { from, to }),
    ]);
    const merged = [...chained.entries, ...observed.entries]
      .sort((a, b) => String(b.occurredAt).localeCompare(String(a.occurredAt)))
      .slice(0, take);
    const actorSample = merged[0];
    const analysis = await this.ai.analyseUserBehaviour({
      actor: {
        id: userId,
        email: null,
        displayName: actorSample?.actorDisplayName ?? actorSample?.actorUsername ?? null,
      },
      period: { from: from ?? null, to: to ?? null },
      counts: {
        actions: counts.actions,
        failures: counts.failures,
        reads: counts.reads,
      },
      events: merged.map((e) => ({
        occurredAt: new Date(e.occurredAt).toISOString(),
        action: e.eventName,
        outcome: e.outcome,
        integrity: e.integrity,
        resourceType: e.targetType,
        resourceId: e.targetId,
        httpMethod: e.httpMethod,
        path: e.requestPath,
        statusCode: e.httpStatus,
        summary: e.summary,
      })),
      lang: body.lang === 'en' ? 'en' : 'ar',
    });
    return {
      ...analysis,
      period: { from: from ?? null, to: to ?? null },
      counts,
    };
  }

  @Permissions('ai:use')
  @Post('cve/:id')
  analyze(@Param('id') id: string): Promise<CveAiResult> {
    return this.ai.analyzeCve(id);
  }

  @Permissions('ai:use')
  @Post('cve/:id/poc')
  pythonPoc(@Param('id') id: string): Promise<CvePythonPoc> {
    return this.ai.buildPythonPoc(id);
  }

  @Permissions('reports:export')
  @Post('cve/:id/report')
  async cveReport(
    @Param('id') id: string,
    @Query('lang') lang: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const reportLang: ReportLang = lang === 'ar' ? 'ar' : 'en';
    const report = await this.ai.buildCveReport(id, reportLang);
    const buffer = await buildCveReportDocx(report);
    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="report-${id}.docx"`,
      'Content-Length': String(buffer.length),
    });
    return new StreamableFile(buffer);
  }

  @Permissions('ai:use')
  @Post('cve/:id/verify')
  async verifyCve(
    @Req() req: { user: ScopeViewer },
    @Param('id') id: string,
  ): Promise<CveVerifyResponse> {
    const plan = await this.ai.buildVerificationPlan(id);
    const cve = await this.cves.getById(id);
    const results = await this.verify.verify(cve, plan, await this.scope.allowedAssetIds(req.user));
    return { plan, results, generatedAt: new Date().toISOString() };
  }

  @Permissions('ai:use')
  @Post('asset/:id/verify')
  async verifyAsset(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AssetScanResult> {
    await this.scope.assertAsset(req.user, id);
    return this.verify.scanAsset(id);
  }

  @Permissions('ai:use')
  @Post('asset/:id/cve/:cveId/scan')
  async scanAssetCve(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Param('cveId') cveId: string,
  ): Promise<{ plan: CveVerifyPlan; result: AssetCveScanResult; generatedAt: string }> {
    await this.scope.assertAsset(req.user, id);
    const plan = await this.ai.buildVerificationPlan(cveId);
    const cve = await this.cves.getById(cveId);
    const result = await this.verify.scanAssetCve(id, cve, plan);
    return { plan, result, generatedAt: new Date().toISOString() };
  }
}
