import { BadRequestException, Controller, ForbiddenException, Get, NotFoundException, Param, ParseIntPipe, Query, Req, Res } from '@nestjs/common';
import { effectivePermissions } from '../auth/permissions';
import { ConsoleAccess, Permissions } from '../auth/decorators';
import { AuditAnchorService } from './audit-anchor.service';
import { AuditEventService } from './audit-event.service';
import { AuditTraceService } from './audit-trace.service';
import {
  AUDIT_CATEGORIES,
  AUDIT_SEVERITIES,
  AUDIT_SOURCES,
  AuditCategory,
  AuditSeverity,
  AuditService,
  AuditSource,
  EvidencePack,
  evidenceCsv,
} from './audit.service';

type AuditViewer = {
  user: {
    id: number;
    username: string;
    role: string;
    workspaceId?: number | null;
    permissions?: string[];
  };
};

type ScopeKind = 'department' | 'platform' | 'global';

interface AuditScope {
  kind: ScopeKind;
  workspaceId: number | null;
}

@ConsoleAccess()
@Controller('audit')
export class AuditController {
  constructor(
    private readonly audit: AuditService,
    private readonly anchors: AuditAnchorService,
    private readonly traces: AuditTraceService,
    private readonly events: AuditEventService,
  ) {}

  @Permissions('audit:view')
  @Get()
  async list(
    @Req() req: AuditViewer,
    @Query('action') action?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
    @Query('workspaceId') workspaceId?: string,
    @Query('scope') scope?: string,
    @Query('actorUserId') actorUserId?: string,
    @Query('actor') actor?: string,
    @Query('category') category?: string,
    @Query('severity') severity?: string,
    @Query('source') source?: string,
    @Query('outcome') outcome?: string,
    @Query('targetType') targetType?: string,
    @Query('targetId') targetId?: string,
    @Query('q') q?: string,
  ) {
    const resolved = this.scope(req, workspaceId, scope);
    if (resolved.kind === 'global') {
      await this.audit.record({
        workspaceId: null,
        actorUserId: req.user.id,
        actorUsername: req.user.username,
        action: 'audit.global.view',
        category: 'access',
        severity: 'critical',
        targetType: 'audit',
        outcome: 'success',
        summary: `${req.user.username} opened the global audit trail`,
        metadata: { from: from ?? null, to: to ?? null, category: category ?? null, actorUserId: actorUserId ?? null },
        ipAddress: null,
      });
    }
    return this.audit.list({
      workspaceId: resolved.workspaceId,
      allWorkspaces: resolved.kind === 'global',
      action: action || undefined,
      from: from || undefined,
      to: to || undefined,
      limit: limit ? Number(limit) : undefined,
      before: before ? Number(before) : undefined,
      actorUserId: actorUserId && Number.isInteger(Number(actorUserId)) ? Number(actorUserId) : undefined,
      actor: actor || undefined,
      category: AUDIT_CATEGORIES.includes(category as AuditCategory) ? category as AuditCategory : undefined,
      severity: AUDIT_SEVERITIES.includes(severity as AuditSeverity) ? severity as AuditSeverity : undefined,
      source: AUDIT_SOURCES.includes(source as AuditSource) ? source as AuditSource : undefined,
      outcome: ['success', 'failure', 'denied', 'partial'].includes(String(outcome)) ? outcome as 'success' | 'failure' | 'denied' | 'partial' : undefined,
      targetType: targetType || undefined,
      targetId: targetId || undefined,
      search: q || undefined,
    });
  }

  /**
   * Phase 1 dossier: every chained action this account performed in the
   * resolved department, plus the raw reads from the trace tier.
   */
  @Permissions('audit:view')
  @Get('users/:userId')
  async userDossier(
    @Req() req: AuditViewer,
    @Param('userId', ParseIntPipe) userId: number,
    @Query('workspaceId') workspaceId?: string,
    @Query('scope') scope?: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
    @Query('readsBefore') readsBefore?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const resolved = this.scope(req, workspaceId, scope);
    const take = limit ? Number(limit) : 100;
    const range = {
      from: from && !Number.isNaN(Date.parse(from)) ? new Date(from).toISOString() : undefined,
      to: to && !Number.isNaN(Date.parse(to)) ? new Date(to).toISOString() : undefined,
    };
    const [chained, observed, counts] = await Promise.all([
      this.events.list({
        workspaceId: resolved.workspaceId,
        allWorkspaces: resolved.kind === 'global',
        actorUserId: userId,
        integrity: 'chained',
        limit: take,
        before: before ? Number(before) : undefined,
        from: range.from,
        to: range.to,
      }),
      this.events.list({
        workspaceId: resolved.workspaceId,
        allWorkspaces: resolved.kind === 'global',
        actorUserId: userId,
        integrity: 'observed',
        limit: take,
        before: readsBefore ? Number(readsBefore) : undefined,
        from: range.from,
        to: range.to,
      }),
      this.events.countByActor(resolved.workspaceId, userId, resolved.kind === 'global', range),
    ]);
    return {
      subject: { kind: 'user' as const, id: userId },
      period: { from: range.from ?? null, to: range.to ?? null },
      counts,
      entries: chained.entries.map(eventAsLegacyEntry),
      nextBefore: chained.nextBefore,
      // Same rich shape as writes so the desk inspector can show IP, agent,
      // headers, query and payloads when an observed (read) row is opened.
      reads: observed.entries.map(eventAsLegacyEntry),
      nextReadBefore: observed.nextBefore,
      events: [...chained.entries, ...observed.entries],
    };
  }

  @Permissions('audit:view')
  @Get('events')
  listEvents(
    @Req() req: AuditViewer,
    @Query('workspaceId') workspaceId?: string,
    @Query('scope') scope?: string,
    @Query('actorUserId') actorUserId?: string,
    @Query('assetId') assetId?: string,
    @Query('integrity') integrity?: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
    @Query('q') q?: string,
  ) {
    const resolved = this.scope(req, workspaceId, scope);
    return this.events.list({
      workspaceId: resolved.workspaceId,
      allWorkspaces: resolved.kind === 'global',
      actorUserId: actorUserId && Number.isInteger(Number(actorUserId)) ? Number(actorUserId) : undefined,
      assetId: assetId && Number.isInteger(Number(assetId)) ? Number(assetId) : undefined,
      integrity: integrity === 'chained' || integrity === 'observed' ? integrity : undefined,
      limit: limit ? Number(limit) : undefined,
      before: before ? Number(before) : undefined,
      search: q || undefined,
    });
  }

  @Permissions('audit:view')
  @Get('events/:id')
  async oneEvent(
    @Req() req: AuditViewer,
    @Param('id', ParseIntPipe) id: number,
    @Query('workspaceId') workspaceId?: string,
    @Query('scope') scope?: string,
  ) {
    const resolved = this.scope(req, workspaceId, scope);
    const row = await this.events.getById(id, resolved.workspaceId, resolved.kind === 'global');
    if (!row) throw new NotFoundException(`Audit event ${id} not found`);
    return row;
  }

  @Permissions('audit:view')
  @Get('traces')
  tracesList(
    @Req() req: AuditViewer,
    @Query('workspaceId') workspaceId?: string,
    @Query('scope') scope?: string,
    @Query('actorUserId') actorUserId?: string,
    @Query('assetId') assetId?: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) {
    const resolved = this.scope(req, workspaceId, scope);
    return this.traces.list({
      workspaceId: resolved.kind === 'global' ? undefined : resolved.workspaceId,
      actorUserId: actorUserId && Number.isInteger(Number(actorUserId)) ? Number(actorUserId) : undefined,
      assetId: assetId && Number.isInteger(Number(assetId)) ? Number(assetId) : undefined,
      limit: limit ? Number(limit) : undefined,
      beforeId: before ? Number(before) : undefined,
    });
  }

  /** Accounts that appear in this scope, with their entry counts. */
  @Permissions('audit:view')
  @Get('actors')
  actors(
    @Req() req: AuditViewer,
    @Query('workspaceId') workspaceId?: string,
    @Query('scope') scope?: string,
  ) {
    const resolved = this.scope(req, workspaceId, scope);
    return this.audit.actors(resolved.workspaceId, resolved.kind === 'global');
  }

  /** Daily integrity anchors, newest first. */
  @Permissions('audit:view')
  @Get('anchors')
  listAnchors(@Query('limit') limit?: string) {
    return this.anchors.list(limit ? Number(limit) : undefined);
  }

  @Permissions('audit:view')
  @Get('verify')
  verify(
    @Req() req: AuditViewer,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('workspaceId') workspaceId?: string,
    @Query('scope') scope?: string,
  ) {
    const resolved = this.scope(req, workspaceId, scope);
    return this.audit.verify(resolved.workspaceId, from || undefined, to || undefined);
  }

  /**
   * Cross-department integrity: every anchor must still match the rows it
   * summarises, and the platform chain must verify.
   */
  @Permissions('audit:view')
  @Get('global/verify')
  verifyGlobal(
    @Req() req: AuditViewer,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    if (!canSeeGlobal(req.user)) throw new ForbiddenException('Missing permission: audit:global');
    return this.anchors.verifyGlobal(from || undefined, to || undefined);
  }

  @Permissions('audit:export')
  @Get('evidence')
  async evidence(
    @Req() req: AuditViewer,
    @Res({ passthrough: true }) res: { setHeader: (name: string, value: string) => void },
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('workspaceId') workspaceId?: string,
    @Query('scope') scope?: string,
    @Query('format') format?: string,
  ): Promise<EvidencePack | string> {
    const resolved = this.scope(req, workspaceId, scope);
    const csv = format === 'csv';
    const global = resolved.kind === 'global';
    if (global) {
      await this.audit.record({
        workspaceId: null,
        actorUserId: req.user.id,
        actorUsername: req.user.username,
        action: 'audit.global.export',
        category: 'access',
        severity: 'critical',
        targetType: 'audit',
        outcome: 'success',
        summary: `${req.user.username} exported the global audit trail`,
        metadata: { from: from ?? null, to: to ?? null, format: csv ? 'csv' : 'json' },
        ipAddress: null,
      });
    }
    const pack = await this.audit.evidencePack(
      resolved.workspaceId,
      from || undefined,
      to || undefined,
      { id: req.user.id, username: req.user.username },
      global,
    );
    res.setHeader('Content-Type', csv ? 'text/csv; charset=utf-8' : 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="cvem-evidence-${global ? 'global' : resolved.workspaceId ?? 'platform'}${csv ? '.csv' : '.json'}"`,
    );
    return csv ? evidenceCsv(pack) : pack;
  }

  /**
   * A manager or auditor is pinned to its own department. A platform
   * administrator must name a department explicitly, or ask for the platform
   * chain; the global scope additionally requires `audit:global`.
   */
  private scope(req: AuditViewer, requested?: string, scope?: string): AuditScope {
    if (scope === 'all' || scope === 'global') {
      if (!canSeeGlobal(req.user)) throw new ForbiddenException('Missing permission: audit:global');
      return { kind: 'global', workspaceId: null };
    }
    if (req.user.role === 'admin') {
      if (scope === 'platform' || requested === undefined || requested === '') {
        return { kind: 'platform', workspaceId: null };
      }
      const value = Number(requested);
      if (!Number.isInteger(value) || value <= 0) throw new BadRequestException('workspaceId must be a positive integer');
      return { kind: 'department', workspaceId: value };
    }
    if (req.user.workspaceId == null) throw new BadRequestException('No active department');
    return { kind: 'department', workspaceId: req.user.workspaceId };
  }
}

function canSeeGlobal(user: AuditViewer['user']): boolean {
  if (user.role === 'admin') return true;
  return effectivePermissions(user).includes('audit:global');
}

function eventAsLegacyEntry(row: {
  id: number;
  occurredAt: Date;
  eventName: string;
  eventCategory: string;
  severity: string;
  source: string;
  actorUserId: number | null;
  actorUsername: string;
  actorType: string;
  targetType: string | null;
  targetId: string | null;
  targetLabel: string | null;
  outcome: string;
  reason: string | null;
  summary: string | null;
  changes: unknown[];
  requestId: string | null;
  sessionId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  httpMethod: string | null;
  endpoint: string | null;
  requestPath: string | null;
  query: Record<string, unknown>;
  referer: string | null;
  requestPayload: unknown;
  requestHeaders: Record<string, unknown>;
  uploadFiles: unknown[];
  httpStatus: number | null;
  durationMs: number | null;
  responsePayload: unknown;
  hash: string | null;
}) {
  return {
    id: row.id,
    occurredAt: row.occurredAt,
    createdAt: row.occurredAt,
    action: row.eventName,
    category: row.eventCategory,
    severity: row.severity,
    source: row.source,
    actorUserId: row.actorUserId,
    actorUsername: row.actorUsername,
    actorType: row.actorType,
    targetType: row.targetType,
    targetId: row.targetId,
    targetLabel: row.targetLabel,
    outcome: row.outcome,
    reason: row.reason,
    summary: row.summary,
    changes: row.changes,
    requestId: row.requestId,
    sessionId: row.sessionId,
    ipAddress: row.ipAddress,
    userAgent: row.userAgent,
    httpMethod: row.httpMethod,
    endpoint: row.endpoint,
    requestPath: row.requestPath,
    query: row.query,
    referer: row.referer,
    requestPayload: row.requestPayload,
    requestHeaders: row.requestHeaders,
    uploadFiles: row.uploadFiles,
    httpStatus: row.httpStatus,
    durationMs: row.durationMs,
    responsePayload: row.responsePayload,
    hash: row.hash,
  };
}

