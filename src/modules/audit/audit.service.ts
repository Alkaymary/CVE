import { Injectable, Logger } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import { AuditLogEntity } from '../../core/entities/audit-log.entity';
import { currentAuditContext, markDomainAudited } from './audit.context';
import { AuditEventService } from './audit-event.service';

export interface AuditEntryInput {
  workspaceId: number | null;
  actorUserId?: number | null;
  actorUsername?: string;
  action: string;
  targetType?: string | null;
  targetId?: string | number | null;
  targetLabel?: string | null;
  outcome?: 'success' | 'failure' | 'denied' | 'partial';
  reason?: string | null;
  summary?: string | null;
  changes?: Array<Record<string, unknown>>;
  category?: AuditCategory;
  severity?: AuditSeverity;
  source?: AuditSource;
  actorType?: AuditActorType;
  onBehalfOfUserId?: number | null;
  requestId?: string | null;
  sessionId?: string | null;
  parentEventId?: string | number | null;
  occurredAt?: Date;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}

export interface AuditQuery {
  workspaceId?: number | null;
  /** Ignore the workspace boundary; requires `audit:global` at the controller. */
  allWorkspaces?: boolean;
  action?: string;
  from?: string;
  to?: string;
  limit?: number;
  before?: number;
  /** Exact account id, used by the actor filter. */
  actorUserId?: number;
  /** Username fragment, for finding an account whose id is not known. */
  actor?: string;
  category?: AuditCategory;
  severity?: AuditSeverity;
  source?: AuditSource;
  outcome?: 'success' | 'failure' | 'denied' | 'partial';
  targetType?: string;
  targetId?: string;
  /** Free text over the summary, the action, the actor and the recorded path. */
  search?: string;
}

export type AuditCategory =
  | 'read' | 'write' | 'auth' | 'access' | 'security'
  | 'config' | 'integration' | 'system' | 'domain';

export const AUDIT_CATEGORIES: readonly AuditCategory[] = [
  'read', 'write', 'auth', 'access', 'security', 'config', 'integration', 'system', 'domain',
];

export type AuditSeverity = 'info' | 'notice' | 'warning' | 'critical';
export const AUDIT_SEVERITIES: readonly AuditSeverity[] = ['info', 'notice', 'warning', 'critical'];

export type AuditSource = 'api' | 'ui' | 'job' | 'sync' | 'webhook' | 'cli';
export const AUDIT_SOURCES: readonly AuditSource[] = ['api', 'ui', 'job', 'sync', 'webhook', 'cli'];

export type AuditActorType = 'user' | 'console' | 'system' | 'integration' | 'anonymous';

export function categoryOfAction(action: string): AuditCategory {
  const value = String(action || '');
  if (value.startsWith('event.auth') || value.startsWith('auth.') || value.startsWith('event.user')) return 'auth';
  if (value.startsWith('grant.') || value.startsWith('access.') || value.startsWith('break-glass.')) return 'access';
  if (value.startsWith('security.') || value.startsWith('event.security')) return 'security';
  if (value.startsWith('config.') || value.startsWith('settings.')) return 'config';
  if (value.startsWith('delivery.') || value.startsWith('integration.')) return 'integration';
  if (value.startsWith('event.') || value.startsWith('corpus.') || value.startsWith('sync.')) return 'system';
  if (value === 'http.get' || value === 'http.head' || value === 'http.options') return 'read';
  if (value.startsWith('http.')) return 'write';
  return 'domain';
}

export function severityOfAction(action: string, outcome?: string): AuditSeverity {
  const value = String(action || '');
  if (
    value.startsWith('grant.')
    || value.startsWith('access.')
    || value.startsWith('break-glass.')
    || value.startsWith('security.')
    || value.startsWith('config.')
    || value.startsWith('settings.')
    || value.startsWith('auth.2fa')
  ) return 'critical';
  if (value.endsWith('.delete') || value.endsWith('.remove') || value.endsWith('.revoke')) return 'warning';
  if (outcome === 'failure' || outcome === 'denied') return 'warning';
  if (value.startsWith('auth.') || value.startsWith('event.')) return 'notice';
  return 'info';
}

export interface AuditActor {
  actorUserId: number | null;
  actorUsername: string;
  count: number;
  lastAt: Date | null;
}

export interface AuditEntryView {
  id: number;
  workspaceId: number | null;
  workspaceName?: string | null;
  occurredAt: Date;
  actorUserId: number | null;
  actorUsername: string;
  actorType: string;
  onBehalfOfUserId: number | null;
  action: string;
  category: string;
  severity: string;
  source: string;
  targetType: string | null;
  targetId: string | null;
  targetLabel: string | null;
  outcome: string;
  reason: string | null;
  summary: string | null;
  changes: Array<Record<string, unknown>>;
  requestId: string | null;
  sessionId: string | null;
  parentEventId: string | null;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  userAgent: string | null;
  prevHash: string;
  hash: string;
  createdAt: Date;
}

export interface ChainVerification {
  ok: boolean;
  checked: number;
  /** Entries written before stable-JSON hashing; linked but not content-verified. */
  legacy: number;
  brokenAt: number | null;
  reason: string | null;
}

export interface EvidenceDepartment {
  id: number;
  name: string;
  schemaName: string | null;
  status: string;
}

export interface EvidencePack {
  formatVersion: 2;
  workspaceId: number | null;
  department: EvidenceDepartment | null;
  generatedAt: string;
  generatedBy: { id: number; username: string } | null;
  from: string | null;
  to: string | null;
  entries: AuditEntryView[];
  counts: Record<string, number>;
  chain: ChainVerification;
  manifest: { algorithm: 'sha256'; entryCount: number; digest: string };
}

/** Stable digest over the department, the period and the ordered entry hashes. */
export function evidenceDigest(
  workspaceId: number | null,
  from: string | null,
  to: string | null,
  hashes: string[],
): string {
  return createHash('sha256')
    .update(JSON.stringify([workspaceId, from, to, hashes]))
    .digest('hex');
}

/** CSV rendering for auditors who work in spreadsheets. */
export function evidenceCsv(pack: EvidencePack): string {
  const header = [
    'id', 'occurred_at', 'recorded_at', 'workspace', 'actor_user_id', 'actor_username',
    'action', 'category', 'severity', 'source', 'target_type', 'target_id', 'target_label',
    'outcome', 'reason', 'summary', 'request_id', 'ip_address', 'hash',
  ];
  const cell = (value: unknown) => {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const rows = pack.entries.map((entry) => [
    entry.id,
    entry.occurredAt instanceof Date ? entry.occurredAt.toISOString() : entry.occurredAt,
    entry.createdAt instanceof Date ? entry.createdAt.toISOString() : entry.createdAt,
    entry.workspaceName ?? entry.workspaceId,
    entry.actorUserId,
    entry.actorUsername,
    entry.action,
    entry.category,
    entry.severity,
    entry.source,
    entry.targetType,
    entry.targetId,
    entry.targetLabel,
    entry.outcome,
    entry.reason,
    entry.summary,
    entry.requestId,
    entry.ipAddress,
    entry.hash,
  ].map(cell).join(','));
  return [header.join(','), ...rows].join('\r\n');
}

/** Deterministic JSON: object keys sorted, so jsonb normalisation cannot change a hash. */
function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => sortKeys(item));
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return Object.fromEntries(Object.keys(record).sort().map((key) => [key, sortKeys(record[key])]));
  }
  return value ?? null;
}

function canonicalV2(row: AuditLogEntity): string {
  return JSON.stringify([
    row.workspaceId,
    row.actorUserId,
    row.actorUsername,
    row.action,
    row.targetType,
    row.targetId,
    row.outcome,
    row.reason,
    sortKeys(row.metadata),
    row.ipAddress,
    row.prevHash,
  ]);
}

function isoOf(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

/**
 * Version 3 covers the typed columns as well, so the chain protects the fields
 * an operator filters and reads, not just the old blob.
 */
function canonicalV3(row: AuditLogEntity): string {
  return JSON.stringify([
    row.workspaceId,
    row.actorUserId,
    row.actorUsername,
    row.actorType,
    row.onBehalfOfUserId,
    row.action,
    row.category,
    row.severity,
    row.source,
    row.targetType,
    row.targetId,
    row.targetLabel,
    row.outcome,
    row.reason,
    row.summary,
    sortKeys(row.changes ?? []),
    row.requestId,
    row.sessionId,
    row.parentEventId,
    sortKeys(row.metadata),
    row.ipAddress,
    row.userAgent,
    row.prevHash,
    isoOf(row.occurredAt),
  ]);
}

/**
 * Rows written before `hash_version = 2` keep their link but cannot be
 * content-verified: jsonb normalisation destroyed the original key order.
 */
function hashOfV2(row: AuditLogEntity): string {
  return createHash('sha256').update(canonicalV2(row)).digest('hex');
}

function hashOfV3(row: AuditLogEntity): string {
  return createHash('sha256').update(canonicalV3(row)).digest('hex');
}

function toView(row: AuditLogEntity): AuditEntryView {
  return {
    id: row.id,
    workspaceId: row.workspaceId ?? null,
    occurredAt: row.occurredAt ?? row.createdAt,
    actorUserId: row.actorUserId ?? null,
    actorUsername: row.actorUsername || '',
    actorType: row.actorType || 'user',
    onBehalfOfUserId: row.onBehalfOfUserId ?? null,
    action: row.action,
    category: row.category || 'domain',
    severity: row.severity || 'info',
    source: row.source || 'api',
    targetType: row.targetType ?? null,
    targetId: row.targetId ?? null,
    targetLabel: row.targetLabel ?? null,
    outcome: row.outcome,
    reason: row.reason ?? null,
    summary: row.summary ?? null,
    changes: (row.changes ?? []) as Array<Record<string, unknown>>,
    requestId: row.requestId ?? null,
    sessionId: row.sessionId ?? null,
    parentEventId: row.parentEventId ?? null,
    metadata: row.metadata ?? {},
    ipAddress: row.ipAddress ?? null,
    userAgent: row.userAgent ?? null,
    prevHash: row.prevHash,
    hash: row.hash,
    createdAt: row.createdAt,
  };
}

/** Pure chain check, reused by `verify`, the anchors and the unit tests. */
export function verifyChain(rows: AuditLogEntity[], previousHash = ''): ChainVerification {
  let previous = previousHash;
  let legacy = 0;
  for (const row of rows) {
    if (row.prevHash !== previous) {
      return {
        ok: false,
        checked: rows.length,
        legacy,
        brokenAt: row.id,
        reason: 'prev_hash does not match the previous entry',
      };
    }
    let expected: string | null = null;
    if (row.hashVersion === 2) {
      expected = hashOfV2(row);
    } else if (row.hashVersion === 3) {
      expected = hashOfV3(row);
    } else {
      // Rows written before stable-JSON hashing keep their link but cannot be
      // content-verified.
      legacy += 1;
    }
    if (expected !== null && expected !== row.hash) {
      return {
        ok: false,
        checked: rows.length,
        legacy,
        brokenAt: row.id,
        reason: 'entry hash does not match its content',
      };
    }
    previous = row.hash;
  }
  return { ok: true, checked: rows.length, legacy, brokenAt: null, reason: null };
}

/**
 * Append-only, hash-chained audit trail (ADR-0015).
 *
 * The chain is per department (`workspace_id`), so it can move to a tenant
 * database later without recomputation. Appends take an advisory lock per
 * department so two concurrent requests cannot build divergent chains.
 */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly events: AuditEventService,
  ) {}

  /** Never throws: auditing must not turn a working request into a failure. */
  async record(input: AuditEntryInput): Promise<void> {
    try {
      await this.dataSource.transaction(async (manager) => this.append(manager, input));
      if (!currentAuditContext()) {
        await this.events.record({
          workspaceId: input.workspaceId,
          integrity: 'chained',
          eventName: input.action,
          eventCategory: input.category ?? categoryOfAction(input.action),
          severity: input.severity ?? severityOfAction(input.action, input.outcome),
          source: input.source ?? 'job',
          summary: input.summary,
          actorUserId: input.actorUserId,
          actorUsername: input.actorUsername,
          actorType: input.actorType,
          onBehalfOfUserId: input.onBehalfOfUserId,
          targetType: input.targetType,
          targetId: input.targetId,
          targetLabel: input.targetLabel,
          changes: input.changes,
          outcome: input.outcome,
          reason: input.reason,
          requestId: input.requestId,
          sessionId: input.sessionId,
        });
      }
      markDomainAudited({
        action: input.action,
        category: input.category,
        severity: input.severity,
        source: input.source,
        summary: input.summary,
        changes: input.changes,
        targetType: input.targetType,
        targetId: input.targetId,
        targetLabel: input.targetLabel,
        reason: input.reason,
        outcome: input.outcome,
        actorUserId: input.actorUserId,
        actorUsername: input.actorUsername,
        actorType: input.actorType,
        workspaceId: input.workspaceId,
        onBehalfOfUserId: input.onBehalfOfUserId,
      });
    } catch (error) {
      this.logger.warn(
        `Audit write failed for ${input.action}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  /** Throwing variant, for flows where audit is a precondition (break-glass). */
  async recordOrFail(input: AuditEntryInput, manager?: EntityManager): Promise<void> {
    if (manager) {
      await this.append(manager, input);
    } else {
      await this.dataSource.transaction(async (tx) => this.append(tx, input));
    }
    markDomainAudited({
      action: input.action,
      workspaceId: input.workspaceId,
      actorUserId: input.actorUserId,
      actorUsername: input.actorUsername,
      targetType: input.targetType,
      targetId: input.targetId,
      targetLabel: input.targetLabel,
      outcome: input.outcome,
      summary: input.summary,
      changes: input.changes,
      reason: input.reason,
    });
  }

  private async append(manager: EntityManager, input: AuditEntryInput): Promise<void> {
    const lockKey = `audit:${input.workspaceId ?? 'platform'}`;
    await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [lockKey]);
    const last = await manager.query(
      `SELECT hash FROM audit_log WHERE workspace_id IS NOT DISTINCT FROM $1 ORDER BY id DESC LIMIT 1`,
      [input.workspaceId],
    );
    const prevHash = (last?.[0]?.hash as string) || '';
    const metadata = { ...(input.metadata ?? {}) };
    const outcome = input.outcome || 'success';
    const category = input.category ?? categoryOfAction(input.action);
    const resolvedMetadata = { ...metadata };
    if (typeof resolvedMetadata.category !== 'string' || !resolvedMetadata.category) {
      resolvedMetadata.category = category;
    }
    const row: AuditLogEntity = {
      workspaceId: input.workspaceId ?? null,
      occurredAt: input.occurredAt ?? new Date(),
      actorUserId: input.actorUserId ?? null,
      actorUsername: (input.actorUsername || '').slice(0, 32),
      actorType: input.actorType ?? (input.actorUserId ? 'user' : input.actorUsername ? 'anonymous' : 'system'),
      onBehalfOfUserId: input.onBehalfOfUserId ?? null,
      action: input.action.slice(0, 64),
      category,
      severity: input.severity ?? severityOfAction(input.action, outcome),
      source: input.source ?? 'api',
      targetType: input.targetType ? String(input.targetType).slice(0, 32) : null,
      targetId: input.targetId === undefined || input.targetId === null ? null : String(input.targetId).slice(0, 64),
      targetLabel: input.targetLabel ? String(input.targetLabel).slice(0, 200) : null,
      outcome,
      reason: input.reason ? String(input.reason).slice(0, 500) : null,
      summary: input.summary ? String(input.summary).slice(0, 1000) : null,
      changes: input.changes ?? [],
      requestId: input.requestId ?? null,
      sessionId: input.sessionId ? String(input.sessionId).slice(0, 64) : null,
      parentEventId: input.parentEventId === undefined || input.parentEventId === null
        ? null
        : String(input.parentEventId),
      metadata: resolvedMetadata,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ? String(input.userAgent).slice(0, 300) : null,
      prevHash,
    } as AuditLogEntity;
    const hash = hashOfV3(row);
    const repo = manager.getRepository(AuditLogEntity);
    await repo.insert({
      ...row,
      metadata: row.metadata as never,
      changes: row.changes as never,
      hash,
      hashVersion: 3,
    });
  }

  async list(query: AuditQuery): Promise<{ entries: AuditEntryView[]; nextBefore: number | null }> {
    const limit = Math.min(Math.max(Number(query.limit) || 100, 1), 500);
    const builder = this.dataSource.getRepository(AuditLogEntity).createQueryBuilder('entry')
      .orderBy('entry.id', 'DESC')
      .take(limit + 1);
    if (!query.allWorkspaces) {
      if (query.workspaceId == null) builder.andWhere('entry.workspace_id IS NULL');
      else builder.andWhere('entry.workspace_id = :workspaceId', { workspaceId: query.workspaceId });
    }
    if (query.action) builder.andWhere('entry.action = :action', { action: query.action });
    if (query.actorUserId != null) builder.andWhere('entry.actor_user_id = :actorUserId', { actorUserId: query.actorUserId });
    if (query.actor) builder.andWhere('entry.actor_username ILIKE :actor', { actor: `%${query.actor}%` });
    if (query.category) builder.andWhere('entry.category = :category', { category: query.category });
    if (query.severity) builder.andWhere('entry.severity = :severity', { severity: query.severity });
    if (query.source) builder.andWhere('entry.source = :source', { source: query.source });
    if (query.outcome) builder.andWhere('entry.outcome = :outcome', { outcome: query.outcome });
    if (query.targetType) builder.andWhere('entry.target_type = :targetType', { targetType: query.targetType });
    if (query.targetId) builder.andWhere('entry.target_id = :targetId', { targetId: query.targetId });
    if (query.search) {
      builder.andWhere(
        `(entry.action ILIKE :search OR entry.actor_username ILIKE :search OR entry.summary ILIKE :search OR entry.metadata ->> 'path' ILIKE :search OR entry.reason ILIKE :search)`,
        { search: `%${query.search}%` },
      );
    }
    if (query.from) builder.andWhere('entry.occurred_at >= :from', { from: query.from });
    if (query.to) builder.andWhere('entry.occurred_at <= :to', { to: query.to });
    if (query.before) builder.andWhere('entry.id < :before', { before: query.before });
    const rows = await builder.getMany();
    const page = rows.slice(0, limit);
    const entries = page.map(toView);
    if (query.allWorkspaces) {
      const ids = [...new Set(entries.map((entry) => entry.workspaceId).filter((id): id is number => id != null))];
      if (ids.length) {
        const names = await this.dataSource.query(
          `SELECT id, name FROM workspaces WHERE id = ANY($1::int[])`,
          [ids],
        );
        const byId = new Map<number, string>((names ?? []).map((row: Record<string, unknown>) => [Number(row.id), String(row.name)]));
        for (const entry of entries) {
          entry.workspaceName = entry.workspaceId == null ? null : byId.get(entry.workspaceId) ?? null;
        }
      }
    }
    return {
      entries,
      nextBefore: rows.length > limit ? page[page.length - 1]?.id ?? null : null,
    };
  }

  async actorCounts(workspaceId: number | null, actorUserId: number, allWorkspaces = false): Promise<{
    actions: number;
    failures: number;
    lastAt: Date | null;
  }> {
    const rows = allWorkspaces
      ? await this.dataSource.query(
        `SELECT COUNT(*)::int AS actions,
                COUNT(*) FILTER (WHERE outcome <> 'success')::int AS failures,
                MAX(occurred_at) AS "lastAt"
           FROM audit_log
          WHERE actor_user_id = $1`,
        [actorUserId],
      )
      : await this.dataSource.query(
        `SELECT COUNT(*)::int AS actions,
                COUNT(*) FILTER (WHERE outcome <> 'success')::int AS failures,
                MAX(occurred_at) AS "lastAt"
           FROM audit_log
          WHERE workspace_id IS NOT DISTINCT FROM $1
            AND actor_user_id = $2`,
        [workspaceId, actorUserId],
      );
    const row = rows?.[0] ?? {};
    return {
      actions: Number(row.actions ?? 0),
      failures: Number(row.failures ?? 0),
      lastAt: row.lastAt ? new Date(String(row.lastAt)) : null,
    };
  }

  /**
   * Distinct actors in one chain, for the operator's filter. Counts make the
   * interesting accounts findable without paging the whole trail.
   */
  async actors(workspaceId: number | null, allWorkspaces = false): Promise<AuditActor[]> {
    const rows = allWorkspaces
      ? await this.dataSource.query(
        `SELECT actor_user_id AS "actorUserId",
                actor_username AS "actorUsername",
                COUNT(*)::int AS "count",
                MAX(occurred_at) AS "lastAt"
           FROM audit_log
          GROUP BY actor_user_id, actor_username
          ORDER BY "count" DESC
          LIMIT 200`,
      )
      : await this.dataSource.query(
        `SELECT actor_user_id AS "actorUserId",
                actor_username AS "actorUsername",
                COUNT(*)::int AS "count",
                MAX(occurred_at) AS "lastAt"
           FROM audit_log
          WHERE workspace_id IS NOT DISTINCT FROM $1
          GROUP BY actor_user_id, actor_username
          ORDER BY "count" DESC
          LIMIT 200`,
        [workspaceId],
      );
    return (rows ?? []).map((row: Record<string, unknown>) => ({
      actorUserId: row.actorUserId == null ? null : Number(row.actorUserId),
      actorUsername: String(row.actorUsername ?? ''),
      count: Number(row.count ?? 0),
      lastAt: row.lastAt ? new Date(String(row.lastAt)) : null,
    }));
  }

  /** Recomputes the chain to prove no entry was edited or removed. */
  async verify(workspaceId: number | null, from?: string, to?: string): Promise<ChainVerification> {
    const builder = this.dataSource.getRepository(AuditLogEntity).createQueryBuilder('entry')
      .where('entry.workspace_id IS NOT DISTINCT FROM :workspaceId', { workspaceId })
      .orderBy('entry.id', 'ASC');
    if (from) builder.andWhere('entry.occurred_at >= :from', { from });
    if (to) builder.andWhere('entry.occurred_at <= :to', { to });
    const rows = await builder.getMany();
    // A period starts mid-chain; seed the check with the entry just before it,
    // otherwise every ranged verification would report a false break.
    let seed = '';
    if (from) {
      const previous = await this.dataSource.getRepository(AuditLogEntity).createQueryBuilder('entry')
        .where('entry.workspace_id IS NOT DISTINCT FROM :workspaceId', { workspaceId })
        .andWhere('entry.occurred_at < :from', { from })
        .orderBy('entry.id', 'DESC')
        .limit(1)
        .getOne();
      seed = previous?.hash ?? '';
    }
    return verifyChain(rows, seed);
  }

  /**
   * A self-describing evidence pack for one department.
   *
   * The manifest digest covers the department identity, the period and the
   * ordered entry hashes, so an auditor can recompute it from the file alone and
   * prove nothing was added, removed or reordered after export.
   */
  async evidencePack(
    workspaceId: number | null,
    from?: string,
    to?: string,
    generatedBy?: { id: number; username: string } | null,
    allWorkspaces = false,
  ): Promise<EvidencePack> {
    const entries: AuditEntryView[] = [];
    let before: number | null = null;
    for (let page = 0; page < 50; page += 1) {
      const result = await this.list({ workspaceId, allWorkspaces, from, to, limit: 500, before: before ?? undefined });
      entries.push(...result.entries);
      if (!result.nextBefore) break;
      before = result.nextBefore;
    }
    const counts: Record<string, number> = {};
    for (const entry of entries) counts[entry.action] = (counts[entry.action] ?? 0) + 1;
    const department = workspaceId == null ? null : await this.department(workspaceId);
    return {
      formatVersion: 2,
      workspaceId,
      department,
      generatedAt: new Date().toISOString(),
      generatedBy: generatedBy ?? null,
      from: from ?? null,
      to: to ?? null,
      entries,
      counts,
      chain: await this.verify(workspaceId, from, to),
      manifest: {
        algorithm: 'sha256',
        entryCount: entries.length,
        digest: evidenceDigest(workspaceId, from ?? null, to ?? null, entries.map((entry) => entry.hash)),
      },
    };
  }

  /** Department identity as it stood when the pack was produced. */
  private async department(workspaceId: number): Promise<EvidenceDepartment | null> {
    const rows = await this.dataSource.query(
      `SELECT id, name, schema_name, status FROM workspaces WHERE id = $1`,
      [workspaceId],
    );
    const row = rows?.[0];
    if (!row) return null;
    return {
      id: Number(row.id),
      name: String(row.name),
      schemaName: row.schema_name ? String(row.schema_name) : null,
      status: String(row.status ?? 'active'),
    };
  }
}
