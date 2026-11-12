import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface AuditTraceView {
  id: string;
  occurredAt: Date;
  workspaceId: number | null;
  requestId: string;
  actorUserId: number | null;
  actorUsername: string;
  actorType: string;
  eventKey: string | null;
  category: string | null;
  method: string | null;
  path: string | null;
  status: number | null;
  durationMs: number | null;
  outcome: string | null;
  metadata: Record<string, unknown>;
}

export interface AuditTraceQuery {
  workspaceId?: number | null;
  actorUserId?: number;
  assetId?: number;
  limit?: number;
  beforeId?: number;
}

export interface AuditTraceInput {
  workspaceId: number | null;
  requestId: string;
  actorUserId?: number | null;
  actorUsername?: string;
  actorType?: string;
  eventKey?: string | null;
  category?: string | null;
  method?: string;
  path?: string;
  status?: number;
  durationMs?: number;
  outcome?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Raw request tier (ADR-0028). Reads and high-volume observations land here
 * instead of the chained trail, so "who looked at what" is recorded without one
 * chained write per page load.
 *
 * The table is partitioned by month; rows are not individually chained. A daily
 * anchor records a digest of the chained trail in the platform chain, which is
 * what makes tampering with a department visible from the global log.
 *
 * Never throws: tracing must not turn a working request into a failure.
 */
@Injectable()
export class AuditTraceService {
  private readonly logger = new Logger(AuditTraceService.name);

  constructor(private readonly dataSource: DataSource) {}

  async record(input: AuditTraceInput): Promise<void> {
    try {
      await this.dataSource.query(
        `INSERT INTO audit_trace
           (workspace_id, request_id, actor_user_id, actor_username, actor_type,
            event_key, category, method, path, status, duration_ms, outcome, metadata)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          input.workspaceId ?? null,
          input.requestId,
          input.actorUserId ?? null,
          (input.actorUsername || '').slice(0, 32),
          input.actorType ?? 'user',
          input.eventKey ? input.eventKey.slice(0, 64) : null,
          input.category ? input.category.slice(0, 16) : null,
          input.method ? input.method.slice(0, 8) : null,
          input.path ? input.path.slice(0, 500) : null,
          input.status ?? null,
          input.durationMs ?? null,
          input.outcome ? input.outcome.slice(0, 16) : 'success',
          input.metadata ?? {},
        ],
      );
    } catch (error) {
      this.logger.warn(
        `Audit trace write failed for ${input.path ?? input.eventKey ?? 'request'}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async list(query: AuditTraceQuery): Promise<{ entries: AuditTraceView[]; nextBefore: number | null }> {
    const limit = Math.min(Math.max(Number(query.limit) || 100, 1), 500);
    const clauses: string[] = [];
    const params: unknown[] = [];
    const add = (fragment: string, value?: unknown) => {
      if (value === undefined) {
        clauses.push(fragment);
        return;
      }
      params.push(value);
      clauses.push(fragment.replace('?', `$${params.length}`));
    };
    if (query.workspaceId === null) add('workspace_id IS NULL');
    else if (query.workspaceId != null) add('workspace_id = ?', query.workspaceId);
    if (query.actorUserId != null) add('actor_user_id = ?', query.actorUserId);
    if (query.assetId != null) add("path ~ ('(?:^|/)assets/' || ? || '(?:/|$|\\?)')", String(query.assetId));
    if (query.beforeId != null) add('id < ?', query.beforeId);
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = await this.dataSource.query(
      `SELECT id, occurred_at AS "occurredAt", workspace_id AS "workspaceId", request_id AS "requestId",
              actor_user_id AS "actorUserId", actor_username AS "actorUsername", actor_type AS "actorType",
              event_key AS "eventKey", category, method, path, status, duration_ms AS "durationMs",
              outcome, metadata
         FROM audit_trace
         ${where}
         ORDER BY id DESC
         LIMIT ${limit + 1}`,
      params,
    );
    const list = Array.isArray(rows) ? rows : [];
    const page = list.slice(0, limit);
    return {
      entries: page.map((row: Record<string, unknown>) => ({
        id: String(row.id),
        occurredAt: row.occurredAt ? new Date(String(row.occurredAt)) : new Date(0),
        workspaceId: row.workspaceId == null ? null : Number(row.workspaceId),
        requestId: String(row.requestId ?? ''),
        actorUserId: row.actorUserId == null ? null : Number(row.actorUserId),
        actorUsername: String(row.actorUsername ?? ''),
        actorType: String(row.actorType ?? 'user'),
        eventKey: row.eventKey == null ? null : String(row.eventKey),
        category: row.category == null ? null : String(row.category),
        method: row.method == null ? null : String(row.method),
        path: row.path == null ? null : String(row.path),
        status: row.status == null ? null : Number(row.status),
        durationMs: row.durationMs == null ? null : Number(row.durationMs),
        outcome: row.outcome == null ? null : String(row.outcome),
        metadata: (row.metadata && typeof row.metadata === 'object') ? row.metadata as Record<string, unknown> : {},
      })),
      nextBefore: list.length > limit ? Number(page[page.length - 1]?.id) || null : null,
    };
  }

  async countByActor(workspaceId: number | null, actorUserId: number): Promise<number> {
    const rows = await this.dataSource.query(
      `SELECT COUNT(*)::int AS count FROM audit_trace
        WHERE workspace_id IS NOT DISTINCT FROM $1 AND actor_user_id = $2`,
      [workspaceId, actorUserId],
    );
    return Number(rows?.[0]?.count ?? 0);
  }
}
