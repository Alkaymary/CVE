import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { createHash } from 'node:crypto';
import { DataSource } from 'typeorm';
import { AuditService, ChainVerification } from './audit.service';

export interface AnchorView {
  id: number;
  workspaceId: number | null;
  periodStart: Date;
  periodEnd: Date;
  entryCount: number;
  root: string;
  lastHash: string;
  createdAt: Date;
}

export interface AnchorMismatch {
  workspaceId: number | null;
  periodStart: Date;
  expectedRoot: string;
  actualRoot: string;
  expectedCount: number;
  actualCount: number;
}

export interface GlobalVerification {
  ok: boolean;
  anchors: number;
  mismatches: AnchorMismatch[];
  platform: ChainVerification;
}

/**
 * Deterministic binary Merkle root over the chained hashes of one day.
 *
 * Leaves are domain-separated from inner nodes so a leaf hash cannot be
 * replayed as a node, and an odd level duplicates its last item (Bitcoin
 * convention) to keep the shape deterministic.
 */
export function merkleRoot(hashes: readonly string[]): string {
  const digest = (value: string) => createHash('sha256').update(value).digest('hex');
  if (!hashes.length) return digest('cvem:audit:anchor:empty');
  let level = hashes.map((hash) => digest(`cvem:audit:leaf:${hash}`));
  while (level.length > 1) {
    const next: string[] = [];
    for (let index = 0; index < level.length; index += 2) {
      const left = level[index];
      const right = level[index + 1] ?? left;
      next.push(digest(`cvem:audit:node:${left}${right}`));
    }
    level = next;
  }
  return level[0];
}

/**
 * Daily integrity anchors (ADR-0028). Each department keeps its own chain; the
 * platform chain records one anchor per department per day, so the global log
 * can prove that no department's history was edited, dropped or reordered
 * without storing a second copy of every event.
 */
@Injectable()
export class AuditAnchorService {
  private readonly logger = new Logger(AuditAnchorService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
  ) {}

  /**
   * 00:10 every day. Re-runs the last seven closed days so a missed run (a
   * restart, a crash, a database outage) self-heals; the unique index makes
   * every repeat a no-op.
   */
  @Cron('10 0 * * *')
  async anchorYesterday(): Promise<void> {
    const today = new Date();
    for (let offset = 1; offset <= 7; offset += 1) {
      const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset));
      try {
        await this.anchorDay(day);
      } catch (error) {
        this.logger.error(
          `Daily audit anchor failed for ${day.toISOString().slice(0, 10)}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }

  /** Anchors every chain that recorded something inside the given UTC day. */
  async anchorDay(day: Date): Promise<{ anchored: number }> {
    const start = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()));
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    if (end.getTime() > Date.now()) {
      throw new Error('Cannot anchor a period that has not closed yet');
    }
    const chains = await this.dataSource.query(
      `SELECT DISTINCT workspace_id AS "workspaceId"
         FROM audit_log
        WHERE occurred_at >= $1 AND occurred_at < $2
        ORDER BY workspace_id NULLS FIRST`,
      [start, end],
    );
    let anchored = 0;
    for (const chain of chains ?? []) {
      const workspaceId: number | null = chain.workspaceId == null ? null : Number(chain.workspaceId);
      const rows = await this.dataSource.query(
        `SELECT hash FROM audit_log
          WHERE workspace_id IS NOT DISTINCT FROM $1
            AND occurred_at >= $2 AND occurred_at < $3
          ORDER BY id ASC`,
        [workspaceId, start, end],
      );
      const hashes = (rows ?? []).map((row: Record<string, unknown>) => String(row.hash));
      if (!hashes.length) continue;
      const root = merkleRoot(hashes);
      const lastHash = hashes[hashes.length - 1];
      const inserted = await this.dataSource.query(
        `INSERT INTO audit_anchor (workspace_id, period_start, period_end, entry_count, root, last_hash)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (COALESCE(workspace_id, 0), period_start, period_end) DO NOTHING
         RETURNING id`,
        [workspaceId, start, end, hashes.length, root, lastHash],
      );
      if (!inserted?.length) continue;
      anchored += 1;
      await this.audit.record({
        workspaceId: null,
        actorType: 'system',
        action: 'audit.workspace.anchor',
        category: 'system',
        severity: 'notice',
        source: 'job',
        targetType: 'workspace',
        targetId: workspaceId,
        targetLabel: workspaceId == null ? 'platform' : `workspace ${workspaceId}`,
        outcome: 'success',
        summary: `Anchored ${hashes.length} entries for ${workspaceId == null ? 'the platform' : `workspace ${workspaceId}`}`,
        metadata: {
          anchoredWorkspaceId: workspaceId,
          periodStart: start.toISOString(),
          periodEnd: end.toISOString(),
          entryCount: hashes.length,
          root,
          lastHash,
        },
      });
    }
    return { anchored };
  }

  async list(limit = 100): Promise<AnchorView[]> {
    const rows = await this.dataSource.query(
      `SELECT id, workspace_id AS "workspaceId", period_start AS "periodStart",
              period_end AS "periodEnd", entry_count AS "entryCount", root,
              last_hash AS "lastHash", created_at AS "createdAt"
         FROM audit_anchor
        ORDER BY period_start DESC, workspace_id NULLS FIRST
        LIMIT $1`,
      [Math.min(Math.max(limit, 1), 500)],
    );
    return (rows ?? []).map((row: Record<string, unknown>) => ({
      id: Number(row.id),
      workspaceId: row.workspaceId == null ? null : Number(row.workspaceId),
      periodStart: new Date(String(row.periodStart)),
      periodEnd: new Date(String(row.periodEnd)),
      entryCount: Number(row.entryCount),
      root: String(row.root),
      lastHash: String(row.lastHash),
      createdAt: new Date(String(row.createdAt)),
    }));
  }

  /**
   * Global integrity: every anchor in the period must still match the rows it
   * summarises, and the platform chain must verify. A mismatch means history in
   * that department was edited, dropped or reordered after the anchor was made.
   */
  async verifyGlobal(from?: string, to?: string): Promise<GlobalVerification> {
    const params: unknown[] = [];
    let where = '';
    if (from) {
      params.push(from);
      where += ` AND period_start >= $${params.length}`;
    }
    if (to) {
      params.push(to);
      where += ` AND period_end <= $${params.length}`;
    }
    const anchors = await this.dataSource.query(
      `SELECT workspace_id AS "workspaceId", period_start AS "periodStart",
              period_end AS "periodEnd", entry_count AS "entryCount", root,
              last_hash AS "lastHash"
         FROM audit_anchor
        WHERE 1 = 1${where}
        ORDER BY period_start ASC, workspace_id NULLS FIRST`,
      params,
    );
    const mismatches: AnchorMismatch[] = [];
    for (const anchor of anchors ?? []) {
      const workspaceId = anchor.workspaceId == null ? null : Number(anchor.workspaceId);
      const rows = await this.dataSource.query(
        `SELECT hash FROM audit_log
          WHERE workspace_id IS NOT DISTINCT FROM $1
            AND occurred_at >= $2 AND occurred_at < $3
          ORDER BY id ASC`,
        [workspaceId, anchor.periodStart, anchor.periodEnd],
      );
      const hashes = (rows ?? []).map((row: Record<string, unknown>) => String(row.hash));
      const actualRoot = merkleRoot(hashes);
      const actualCount = hashes.length;
      if (actualRoot !== String(anchor.root) || actualCount !== Number(anchor.entryCount)) {
        mismatches.push({
          workspaceId,
          periodStart: new Date(String(anchor.periodStart)),
          expectedRoot: String(anchor.root),
          actualRoot,
          expectedCount: Number(anchor.entryCount),
          actualCount,
        });
      }
    }
    const platform = await this.audit.verify(null, from, to);
    return {
      ok: platform.ok && mismatches.length === 0,
      anchors: (anchors ?? []).length,
      mismatches,
      platform,
    };
  }
}
