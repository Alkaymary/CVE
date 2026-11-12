import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { DataSource } from 'typeorm';
import type { HttpEnvelope } from './audit-envelope';
import { currentAuditContext, type AuditPending } from './audit.context';

export type AuditIntegrity = 'chained' | 'observed';

export interface AuditEventView {
  id: number;
  occurredAt: Date;
  createdAt: Date;
  workspaceId: number | null;
  workspaceName: string | null;
  integrity: AuditIntegrity;
  eventName: string;
  eventCategory: string;
  severity: string;
  source: string;
  controller: string | null;
  handler: string | null;
  summary: string | null;
  actorUserId: number | null;
  actorUsername: string;
  actorDisplayName: string | null;
  actorType: string;
  actorRealm: string | null;
  actorRole: string | null;
  onBehalfOfUserId: number | null;
  onBehalfOfUsername: string | null;
  httpMethod: string | null;
  endpoint: string | null;
  requestPath: string | null;
  routeParams: Record<string, unknown>;
  query: Record<string, unknown>;
  queryString: string | null;
  referer: string | null;
  origin: string | null;
  host: string | null;
  protocol: string | null;
  ipAddress: string | null;
  forwardedFor: string | null;
  realIp: string | null;
  userAgent: string | null;
  accept: string | null;
  acceptLanguage: string | null;
  contentType: string | null;
  contentLength: number | null;
  requestHeaders: Record<string, unknown>;
  requestPayload: unknown;
  requestPayloadText: string | null;
  payloadBytes: number | null;
  payloadSha256: string | null;
  payloadTruncated: boolean;
  uploadFiles: unknown[];
  httpStatus: number | null;
  durationMs: number | null;
  responseContentType: string | null;
  responseBytes: number | null;
  responseHeaders: Record<string, unknown>;
  responsePayload: unknown;
  responsePayloadText: string | null;
  responseTruncated: boolean;
  targetType: string | null;
  targetId: string | null;
  targetLabel: string | null;
  changes: unknown[];
  outcome: string;
  reason: string | null;
  errorClass: string | null;
  errorCode: string | null;
  requestId: string | null;
  sessionId: string | null;
  parentEventId: string | null;
  correlationId: string | null;
  uiRoute: string | null;
  prevHash: string | null;
  hash: string | null;
  hashVersion: number | null;
}

export interface AuditEventQuery {
  workspaceId?: number | null;
  allWorkspaces?: boolean;
  actorUserId?: number;
  integrity?: AuditIntegrity;
  eventName?: string;
  targetType?: string;
  targetId?: string;
  assetId?: number;
  from?: string;
  to?: string;
  limit?: number;
  before?: number;
  search?: string;
}

export interface AuditEventWrite {
  workspaceId: number | null;
  integrity: AuditIntegrity;
  eventName: string;
  eventCategory: string;
  severity: string;
  source: string;
  summary?: string | null;
  actorUserId?: number | null;
  actorUsername?: string;
  actorDisplayName?: string | null;
  actorType?: string;
  actorRealm?: string | null;
  actorRole?: string | null;
  onBehalfOfUserId?: number | null;
  onBehalfOfUsername?: string | null;
  envelope?: HttpEnvelope | null;
  httpStatus?: number | null;
  durationMs?: number | null;
  responseContentType?: string | null;
  responseBytes?: number | null;
  responseHeaders?: Record<string, unknown>;
  responsePayload?: unknown;
  responsePayloadText?: string | null;
  responseTruncated?: boolean;
  targetType?: string | null;
  targetId?: string | number | null;
  targetLabel?: string | null;
  changes?: unknown[];
  outcome?: string;
  reason?: string | null;
  errorClass?: string | null;
  errorCode?: string | null;
  requestId?: string | null;
  sessionId?: string | null;
  parentEventId?: string | number | null;
  correlationId?: string | null;
  pending?: AuditPending | null;
}

export function hashEventV4(row: {
  workspaceId: number | null;
  eventName: string;
  actorUserId: number | null;
  actorUsername: string;
  outcome: string;
  httpMethod: string | null;
  endpoint: string | null;
  requestPath: string | null;
  ipAddress: string | null;
  httpStatus: number | null;
  payloadSha256: string | null;
  targetType: string | null;
  targetId: string | null;
  prevHash: string;
  occurredAt: Date;
}): string {
  return createHash('sha256').update(JSON.stringify([
    row.workspaceId,
    row.eventName,
    row.actorUserId,
    row.actorUsername,
    row.outcome,
    row.httpMethod,
    row.endpoint,
    row.requestPath,
    row.ipAddress,
    row.httpStatus,
    row.payloadSha256,
    row.targetType,
    row.targetId,
    row.prevHash,
    row.occurredAt.toISOString(),
  ])).digest('hex');
}

@Injectable()
export class AuditEventService implements OnModuleInit {
  private readonly logger = new Logger(AuditEventService.name);

  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureSchema();
      await this.copyLegacy();
    } catch (error) {
      this.logger.warn(`audit_event schema setup failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async ensureSchema(): Promise<void> {
    await this.dataSource.query(`
      CREATE TABLE IF NOT EXISTS audit_event (
        id bigserial,
        occurred_at timestamptz NOT NULL DEFAULT now(),
        created_at timestamptz NOT NULL DEFAULT now(),
        workspace_id int,
        workspace_name varchar(120),
        integrity varchar(16) NOT NULL,
        event_name varchar(64) NOT NULL,
        event_category varchar(16) NOT NULL DEFAULT 'domain',
        severity varchar(16) NOT NULL DEFAULT 'info',
        source varchar(16) NOT NULL DEFAULT 'api',
        controller varchar(120),
        handler varchar(120),
        summary text,
        actor_user_id int,
        actor_username varchar(32) NOT NULL DEFAULT '',
        actor_display_name varchar(120),
        actor_type varchar(16) NOT NULL DEFAULT 'user',
        actor_realm varchar(16),
        actor_role varchar(32),
        on_behalf_of_user_id int,
        on_behalf_of_username varchar(32),
        http_method varchar(8),
        endpoint varchar(200),
        request_path varchar(500),
        route_params jsonb NOT NULL DEFAULT '{}'::jsonb,
        query jsonb NOT NULL DEFAULT '{}'::jsonb,
        query_string varchar(2000),
        referer varchar(500),
        origin varchar(200),
        host varchar(255),
        protocol varchar(16),
        ip_address varchar(45),
        forwarded_for varchar(500),
        real_ip varchar(45),
        user_agent varchar(500),
        accept varchar(200),
        accept_language varchar(100),
        content_type varchar(100),
        content_length int,
        request_headers jsonb NOT NULL DEFAULT '{}'::jsonb,
        request_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
        request_payload_text text,
        payload_bytes int,
        payload_sha256 varchar(64),
        payload_truncated boolean NOT NULL DEFAULT false,
        upload_files jsonb NOT NULL DEFAULT '[]'::jsonb,
        http_status int,
        duration_ms int,
        response_content_type varchar(100),
        response_bytes int,
        response_headers jsonb NOT NULL DEFAULT '{}'::jsonb,
        response_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
        response_payload_text text,
        response_truncated boolean NOT NULL DEFAULT false,
        target_type varchar(32),
        target_id varchar(64),
        target_label varchar(200),
        changes jsonb NOT NULL DEFAULT '[]'::jsonb,
        outcome varchar(16) NOT NULL DEFAULT 'success',
        reason text,
        error_class varchar(64),
        error_code varchar(64),
        request_id uuid,
        session_id varchar(64),
        parent_event_id bigint,
        correlation_id varchar(64),
        ui_route varchar(300),
        prev_hash varchar(64),
        hash varchar(64),
        hash_version int,
        legacy_table varchar(16),
        legacy_id bigint,
        PRIMARY KEY (id, occurred_at)
      ) PARTITION BY RANGE (occurred_at);
    `);
    await this.dataSource.query(`
      CREATE TABLE IF NOT EXISTS audit_event_default PARTITION OF audit_event DEFAULT;
    `);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_ws_idx ON audit_event (workspace_id, occurred_at DESC);`);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_actor_idx ON audit_event (actor_user_id, occurred_at DESC);`);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_name_idx ON audit_event (event_name, occurred_at DESC);`);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_target_idx ON audit_event (target_type, target_id, occurred_at DESC);`);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_request_idx ON audit_event (request_id);`);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_ip_idx ON audit_event (ip_address, occurred_at DESC);`);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_path_idx ON audit_event (http_method, request_path, occurred_at DESC);`);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_integrity_idx ON audit_event (integrity, workspace_id, id);`);
    await this.dataSource.query(`CREATE INDEX IF NOT EXISTS audit_event_legacy_idx ON audit_event (legacy_table, legacy_id);`);
    await this.dataSource.query(`
      CREATE OR REPLACE FUNCTION audit_event_no_mutate() RETURNS trigger AS $$
      BEGIN
        RAISE EXCEPTION 'audit_event is append-only';
      END;
      $$ LANGUAGE plpgsql;
    `);
    await this.dataSource.query(`DROP TRIGGER IF EXISTS audit_event_no_update ON audit_event;`);
    await this.dataSource.query(`
      CREATE TRIGGER audit_event_no_update
      BEFORE UPDATE OR DELETE ON audit_event
      FOR EACH ROW EXECUTE PROCEDURE audit_event_no_mutate();
    `);
  }

  async copyLegacy(): Promise<void> {
    await this.dataSource.query(`
      INSERT INTO audit_event (
        occurred_at, created_at, workspace_id, integrity,
        event_name, event_category, severity, source, summary,
        actor_user_id, actor_username, actor_type, on_behalf_of_user_id,
        http_method, request_path, ip_address, user_agent, http_status, duration_ms,
        request_headers, request_payload, upload_files, route_params, query,
        response_headers, response_payload, changes,
        target_type, target_id, target_label, outcome, reason,
        request_id, session_id, parent_event_id, prev_hash, hash, hash_version,
        legacy_table, legacy_id
      )
      SELECT
        COALESCE(l.occurred_at, l.created_at), l.created_at, l.workspace_id, 'chained',
        l.action, COALESCE(l.category, 'domain'), COALESCE(l.severity, 'info'), COALESCE(l.source, 'api'), l.summary,
        l.actor_user_id, COALESCE(l.actor_username, ''), COALESCE(l.actor_type, 'user'), l.on_behalf_of_user_id,
        NULLIF(l.metadata->>'method', ''), NULLIF(l.metadata->>'path', ''), l.ip_address, l.user_agent,
        CASE WHEN l.metadata->>'status' ~ '^[0-9]+$' THEN (l.metadata->>'status')::int END,
        CASE WHEN l.metadata->>'durationMs' ~ '^[0-9]+$' THEN (l.metadata->>'durationMs')::int END,
        '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb, '{}'::jsonb,
        '{}'::jsonb, '{}'::jsonb, COALESCE(l.changes, '[]'::jsonb),
        l.target_type, l.target_id, l.target_label, l.outcome, l.reason,
        l.request_id, l.session_id, l.parent_event_id, l.prev_hash, l.hash, l.hash_version,
        'audit_log', l.id
      FROM audit_log l
      WHERE NOT EXISTS (
        SELECT 1 FROM audit_event e WHERE e.legacy_table = 'audit_log' AND e.legacy_id = l.id
      );
    `);
    await this.dataSource.query(`
      INSERT INTO audit_event (
        occurred_at, created_at, workspace_id, integrity,
        event_name, event_category, source,
        actor_user_id, actor_username, actor_type,
        http_method, request_path, http_status, duration_ms, outcome,
        request_id, request_headers, request_payload, upload_files, route_params, query,
        response_headers, response_payload, changes, legacy_table, legacy_id
      )
      SELECT
        t.occurred_at, t.occurred_at, t.workspace_id, 'observed',
        COALESCE(t.event_key, 'http.get'), COALESCE(t.category, 'read'), 'api',
        t.actor_user_id, COALESCE(t.actor_username, ''), COALESCE(t.actor_type, 'user'),
        t.method, t.path, t.status, t.duration_ms, COALESCE(t.outcome, 'success'),
        t.request_id, '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb, '{}'::jsonb,
        '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, 'audit_trace', t.id
      FROM audit_trace t
      WHERE NOT EXISTS (
        SELECT 1 FROM audit_event e WHERE e.legacy_table = 'audit_trace' AND e.legacy_id = t.id
      );
    `);
  }

  async record(input: AuditEventWrite): Promise<void> {
    try {
      await this.insert(input);
    } catch (error) {
      this.logger.warn(
        `audit_event write failed for ${input.eventName}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async insert(input: AuditEventWrite): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
    const pending = input.pending ?? currentAuditContext()?.pending ?? null;
    const envelope = input.envelope ?? null;
    const occurredAt = new Date();
    const eventName = (pending?.action || input.eventName).slice(0, 64);
    const outcome = pending?.outcome || input.outcome || 'success';
    const actorUsername = (pending?.actorUsername || input.actorUsername || '').slice(0, 32);
    const actorUserId = pending?.actorUserId ?? input.actorUserId ?? null;
    const workspaceId = pending?.workspaceId ?? input.workspaceId ?? null;
    const targetType = pending?.targetType ?? input.targetType ?? null;
    const targetId = pending?.targetId ?? input.targetId;
    const targetIdText = targetId === undefined || targetId === null ? null : String(targetId).slice(0, 64);
    const integrity = input.integrity;
    let prevHash: string | null = null;
    let hash: string | null = null;
    let hashVersion: number | null = null;
    if (integrity === 'chained') {
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`audit_event:${workspaceId ?? 'platform'}`]);
      const last = await manager.query(
        `SELECT hash FROM audit_event
          WHERE workspace_id IS NOT DISTINCT FROM $1 AND integrity = 'chained' AND hash IS NOT NULL
          ORDER BY id DESC LIMIT 1`,
        [workspaceId],
      );
      prevHash = (last?.[0]?.hash as string) || '';
      hash = hashEventV4({
        workspaceId,
        eventName,
        actorUserId,
        actorUsername,
        outcome,
        httpMethod: envelope?.httpMethod ?? null,
        endpoint: envelope?.endpoint ?? null,
        requestPath: envelope?.requestPath ?? null,
        ipAddress: envelope?.ipAddress ?? input.envelope?.ipAddress ?? null,
        httpStatus: input.httpStatus ?? null,
        payloadSha256: envelope?.payloadSha256 ?? null,
        targetType: targetType ? String(targetType).slice(0, 32) : null,
        targetId: targetIdText,
        prevHash,
        occurredAt,
      });
      hashVersion = 4;
    }
    await manager.query(
      `INSERT INTO audit_event (
        occurred_at, workspace_id, integrity, event_name, event_category, severity, source,
        controller, handler, summary,
        actor_user_id, actor_username, actor_display_name, actor_type, actor_realm, actor_role,
        on_behalf_of_user_id, on_behalf_of_username,
        http_method, endpoint, request_path, route_params, query, query_string,
        referer, origin, host, protocol, ip_address, forwarded_for, real_ip, user_agent,
        accept, accept_language, content_type, content_length, request_headers,
        request_payload, request_payload_text, payload_bytes, payload_sha256, payload_truncated, upload_files,
        http_status, duration_ms, response_content_type, response_bytes, response_headers,
        response_payload, response_payload_text, response_truncated,
        target_type, target_id, target_label, changes, outcome, reason, error_class, error_code,
        request_id, session_id, parent_event_id, correlation_id, ui_route,
        prev_hash, hash, hash_version
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,
        $8,$9,$10,
        $11,$12,$13,$14,$15,$16,
        $17,$18,
        $19,$20,$21,$22::jsonb,$23::jsonb,$24,
        $25,$26,$27,$28,$29,$30,$31,$32,
        $33,$34,$35,$36,$37::jsonb,
        $38::jsonb,$39,$40,$41,$42,$43::jsonb,
        $44,$45,$46,$47,$48::jsonb,
        $49::jsonb,$50,$51,
        $52,$53,$54,$55::jsonb,$56,$57,$58,$59,
        $60,$61,$62,$63,$64,
        $65,$66,$67
      )`,
      [
        occurredAt,
        workspaceId,
        integrity,
        eventName,
        pending?.category || input.eventCategory,
        pending?.severity || input.severity,
        pending?.source || input.source,
        envelope?.controller ?? null,
        envelope?.handler ?? null,
        (pending?.summary || input.summary || null)?.toString().slice(0, 4000) ?? null,
        actorUserId,
        actorUsername,
        input.actorDisplayName ?? null,
        pending?.actorType || input.actorType || (actorUserId ? 'user' : actorUsername ? 'anonymous' : 'system'),
        input.actorRealm ?? null,
        input.actorRole ?? null,
        pending?.onBehalfOfUserId ?? input.onBehalfOfUserId ?? null,
        input.onBehalfOfUsername ?? null,
        envelope?.httpMethod ?? null,
        envelope?.endpoint ?? null,
        envelope?.requestPath ?? null,
        JSON.stringify(envelope?.routeParams ?? {}),
        JSON.stringify(envelope?.query ?? {}),
        envelope?.queryString ?? null,
        envelope?.referer ?? null,
        envelope?.origin ?? null,
        envelope?.host ?? null,
        envelope?.protocol ?? null,
        envelope?.ipAddress ?? null,
        envelope?.forwardedFor ?? null,
        envelope?.realIp ?? null,
        envelope?.userAgent ?? null,
        envelope?.accept ?? null,
        envelope?.acceptLanguage ?? null,
        envelope?.contentType ?? null,
        envelope?.contentLength ?? null,
        JSON.stringify(envelope?.requestHeaders ?? {}),
        JSON.stringify(envelope?.requestPayload ?? {}),
        envelope?.requestPayloadText ?? null,
        envelope?.payloadBytes ?? null,
        envelope?.payloadSha256 ?? null,
        envelope?.payloadTruncated ?? false,
        JSON.stringify(envelope?.uploadFiles ?? []),
        input.httpStatus ?? null,
        input.durationMs ?? null,
        input.responseContentType ?? null,
        input.responseBytes ?? null,
        JSON.stringify(input.responseHeaders ?? {}),
        JSON.stringify(input.responsePayload ?? {}),
        input.responsePayloadText ?? null,
        input.responseTruncated ?? false,
        targetType ? String(targetType).slice(0, 32) : null,
        targetIdText,
        (pending?.targetLabel || input.targetLabel) ? String(pending?.targetLabel || input.targetLabel).slice(0, 200) : null,
        JSON.stringify(pending?.changes ?? input.changes ?? []),
        outcome,
        pending?.reason || input.reason || null,
        input.errorClass ?? null,
        input.errorCode ?? null,
        input.requestId ?? currentAuditContext()?.requestId ?? null,
        input.sessionId ?? null,
        input.parentEventId == null ? null : Number(input.parentEventId),
        input.correlationId ?? null,
        envelope?.uiRoute ?? null,
        prevHash,
        hash,
        hashVersion,
      ],
    );
    });
  }

  async getById(id: number, workspaceId?: number | null, allWorkspaces = false): Promise<AuditEventView | null> {
    const params: unknown[] = [id];
    let scope = '';
    if (!allWorkspaces) {
      if (workspaceId == null) scope = ' AND workspace_id IS NULL';
      else {
        params.push(workspaceId);
        scope = ' AND workspace_id = $2';
      }
    }
    const rows = await this.dataSource.query(
      `SELECT * FROM audit_event WHERE id = $1${scope} LIMIT 1`,
      params,
    ) as Array<Record<string, unknown>>;
    return rows[0] ? toView(rows[0]) : null;
  }

  async list(query: AuditEventQuery): Promise<{ entries: AuditEventView[]; nextBefore: number | null }> {
    const limit = Math.min(Math.max(Number(query.limit) || 100, 1), 500);
    const clauses: string[] = [];
    const params: unknown[] = [];
    const add = (sql: string, value?: unknown) => {
      if (value === undefined) {
        clauses.push(sql);
        return;
      }
      params.push(value);
      clauses.push(sql.replace('?', `$${params.length}`));
    };
    if (!query.allWorkspaces) {
      if (query.workspaceId == null) add('workspace_id IS NULL');
      else add('workspace_id = ?', query.workspaceId);
    }
    if (query.actorUserId != null) add('actor_user_id = ?', query.actorUserId);
    if (query.integrity) add('integrity = ?', query.integrity);
    if (query.eventName) add('event_name = ?', query.eventName);
    if (query.targetType) add('target_type = ?', query.targetType);
    if (query.targetId) add('target_id = ?', query.targetId);
    if (query.from) add('occurred_at >= ?', query.from);
    if (query.to) add('occurred_at <= ?', query.to);
    if (query.before != null) add('id < ?', query.before);
    if (query.search) {
      const like = `%${query.search}%`;
      const start = params.length + 1;
      params.push(like, like, like, like, like);
      clauses.push(
        `(event_name ILIKE $${start} OR actor_username ILIKE $${start + 1} OR summary ILIKE $${start + 2} OR request_path ILIKE $${start + 3} OR COALESCE(reason,'') ILIKE $${start + 4})`,
      );
    }
    if (query.assetId != null) {
      params.push(String(query.assetId));
      const targetSlot = params.length;
      params.push(String(query.assetId));
      clauses.push(
        `((target_type = 'asset' AND target_id = $${targetSlot}) OR request_path ~ ('(?:^|/)assets/' || $${params.length} || '(?:/|$|\\?)'))`,
      );
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.dataSource.query(
      `SELECT * FROM audit_event ${where} ORDER BY id DESC LIMIT ${limit + 1}`,
      params,
    ) as Array<Record<string, unknown>>;
    const mapped = rows.slice(0, limit).map(toView);
    return {
      entries: mapped,
      nextBefore: rows.length > limit ? mapped[mapped.length - 1]?.id ?? null : null,
    };
  }

  async countByActor(
    workspaceId: number | null,
    actorUserId: number,
    allWorkspaces = false,
    range?: { from?: string; to?: string },
  ): Promise<{
    actions: number;
    failures: number;
    reads: number;
    lastAt: Date | null;
  }> {
    const clauses: string[] = ['actor_user_id = $1'];
    const params: unknown[] = [actorUserId];
    if (!allWorkspaces) {
      params.push(workspaceId);
      clauses.push(`workspace_id IS NOT DISTINCT FROM $${params.length}`);
    }
    if (range?.from) {
      params.push(range.from);
      clauses.push(`occurred_at >= $${params.length}`);
    }
    if (range?.to) {
      params.push(range.to);
      clauses.push(`occurred_at <= $${params.length}`);
    }
    const rows = await this.dataSource.query(
      `SELECT
          COUNT(*) FILTER (WHERE integrity = 'chained')::int AS actions,
          COUNT(*) FILTER (WHERE integrity = 'chained' AND outcome <> 'success')::int AS failures,
          COUNT(*) FILTER (WHERE integrity = 'observed')::int AS reads,
          MAX(occurred_at) AS "lastAt"
         FROM audit_event
        WHERE ${clauses.join(' AND ')}`,
      params,
    );
    const row = rows?.[0] ?? {};
    return {
      actions: Number(row.actions ?? 0),
      failures: Number(row.failures ?? 0),
      reads: Number(row.reads ?? 0),
      lastAt: row.lastAt ? new Date(String(row.lastAt)) : null,
    };
  }
}

function jsonOf(value: unknown, fallback: unknown): unknown {
  if (value == null) return fallback;
  if (typeof value === 'string') {
    try { return JSON.parse(value) as unknown; } catch { return fallback; }
  }
  return value;
}

function toView(row: Record<string, unknown>): AuditEventView {
  return {
    id: Number(row.id),
    occurredAt: new Date(String(row.occurred_at ?? row.occurredAt)),
    createdAt: new Date(String(row.created_at ?? row.createdAt ?? row.occurred_at)),
    workspaceId: row.workspace_id == null ? null : Number(row.workspace_id),
    workspaceName: row.workspace_name == null ? null : String(row.workspace_name),
    integrity: (row.integrity as AuditIntegrity) || 'observed',
    eventName: String(row.event_name ?? ''),
    eventCategory: String(row.event_category ?? 'domain'),
    severity: String(row.severity ?? 'info'),
    source: String(row.source ?? 'api'),
    controller: row.controller == null ? null : String(row.controller),
    handler: row.handler == null ? null : String(row.handler),
    summary: row.summary == null ? null : String(row.summary),
    actorUserId: row.actor_user_id == null ? null : Number(row.actor_user_id),
    actorUsername: String(row.actor_username ?? ''),
    actorDisplayName: row.actor_display_name == null ? null : String(row.actor_display_name),
    actorType: String(row.actor_type ?? 'user'),
    actorRealm: row.actor_realm == null ? null : String(row.actor_realm),
    actorRole: row.actor_role == null ? null : String(row.actor_role),
    onBehalfOfUserId: row.on_behalf_of_user_id == null ? null : Number(row.on_behalf_of_user_id),
    onBehalfOfUsername: row.on_behalf_of_username == null ? null : String(row.on_behalf_of_username),
    httpMethod: row.http_method == null ? null : String(row.http_method),
    endpoint: row.endpoint == null ? null : String(row.endpoint),
    requestPath: row.request_path == null ? null : String(row.request_path),
    routeParams: jsonOf(row.route_params, {}) as Record<string, unknown>,
    query: jsonOf(row.query, {}) as Record<string, unknown>,
    queryString: row.query_string == null ? null : String(row.query_string),
    referer: row.referer == null ? null : String(row.referer),
    origin: row.origin == null ? null : String(row.origin),
    host: row.host == null ? null : String(row.host),
    protocol: row.protocol == null ? null : String(row.protocol),
    ipAddress: row.ip_address == null ? null : String(row.ip_address),
    forwardedFor: row.forwarded_for == null ? null : String(row.forwarded_for),
    realIp: row.real_ip == null ? null : String(row.real_ip),
    userAgent: row.user_agent == null ? null : String(row.user_agent),
    accept: row.accept == null ? null : String(row.accept),
    acceptLanguage: row.accept_language == null ? null : String(row.accept_language),
    contentType: row.content_type == null ? null : String(row.content_type),
    contentLength: row.content_length == null ? null : Number(row.content_length),
    requestHeaders: jsonOf(row.request_headers, {}) as Record<string, unknown>,
    requestPayload: jsonOf(row.request_payload, {}),
    requestPayloadText: row.request_payload_text == null ? null : String(row.request_payload_text),
    payloadBytes: row.payload_bytes == null ? null : Number(row.payload_bytes),
    payloadSha256: row.payload_sha256 == null ? null : String(row.payload_sha256),
    payloadTruncated: Boolean(row.payload_truncated),
    uploadFiles: (jsonOf(row.upload_files, []) as unknown[]),
    httpStatus: row.http_status == null ? null : Number(row.http_status),
    durationMs: row.duration_ms == null ? null : Number(row.duration_ms),
    responseContentType: row.response_content_type == null ? null : String(row.response_content_type),
    responseBytes: row.response_bytes == null ? null : Number(row.response_bytes),
    responseHeaders: jsonOf(row.response_headers, {}) as Record<string, unknown>,
    responsePayload: jsonOf(row.response_payload, {}),
    responsePayloadText: row.response_payload_text == null ? null : String(row.response_payload_text),
    responseTruncated: Boolean(row.response_truncated),
    targetType: row.target_type == null ? null : String(row.target_type),
    targetId: row.target_id == null ? null : String(row.target_id),
    targetLabel: row.target_label == null ? null : String(row.target_label),
    changes: jsonOf(row.changes, []) as unknown[],
    outcome: String(row.outcome ?? 'success'),
    reason: row.reason == null ? null : String(row.reason),
    errorClass: row.error_class == null ? null : String(row.error_class),
    errorCode: row.error_code == null ? null : String(row.error_code),
    requestId: row.request_id == null ? null : String(row.request_id),
    sessionId: row.session_id == null ? null : String(row.session_id),
    parentEventId: row.parent_event_id == null ? null : String(row.parent_event_id),
    correlationId: row.correlation_id == null ? null : String(row.correlation_id),
    uiRoute: row.ui_route == null ? null : String(row.ui_route),
    prevHash: row.prev_hash == null ? null : String(row.prev_hash),
    hash: row.hash == null ? null : String(row.hash),
    hashVersion: row.hash_version == null ? null : Number(row.hash_version),
  };
}
