import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * A scrape must answer, not hang: a stalled database would otherwise hold the
 * metrics request open past the scraper's timeout.
 */
const PROBE_TIMEOUT_MS = 2_000;

/** The numbers a scrape exposes. Nothing here is sampled or guessed. */
export interface MetricsSnapshot {
  up: boolean;
  uptimeSeconds: number;
  dbUp: boolean;
  outboxPending: number | null;
  outboxDead: number | null;
}

/**
 * Render a snapshot in the Prometheus text exposition format. Pure and exported
 * so it can be tested without a database.
 */
export function renderPrometheus(snapshot: MetricsSnapshot): string {
  const lines: string[] = [
    '# HELP cvem_up Process liveness (1 = answering).',
    '# TYPE cvem_up gauge',
    `cvem_up ${snapshot.up ? 1 : 0}`,
    '# HELP cvem_uptime_seconds Process uptime in seconds.',
    '# TYPE cvem_uptime_seconds gauge',
    `cvem_uptime_seconds ${snapshot.uptimeSeconds}`,
    '# HELP cvem_db_up Control database answers a trivial query (1 = up).',
    '# TYPE cvem_db_up gauge',
    `cvem_db_up ${snapshot.dbUp ? 1 : 0}`,
  ];

  // Omitted entirely on a fresh database with no outbox table yet: a scrape must
  // never invent a backlog that does not exist.
  if (snapshot.outboxPending !== null || snapshot.outboxDead !== null) {
    lines.push(
      '# HELP cvem_delivery_outbox_total Delivery outbox rows by state.',
      '# TYPE cvem_delivery_outbox_total gauge',
      `cvem_delivery_outbox_total{state="pending"} ${snapshot.outboxPending ?? 0}`,
      `cvem_delivery_outbox_total{state="dead"} ${snapshot.outboxDead ?? 0}`,
    );
  }

  return lines.join('\n') + '\n';
}

/** Gathers the gauges; the controller only formats them. */
@Injectable()
export class MetricsService {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  async snapshot(): Promise<MetricsSnapshot> {
    const dbUp = await this.databaseAnswers();
    const backlog = dbUp ? await this.outboxBacklog() : null;
    return {
      up: true,
      uptimeSeconds: Math.round(process.uptime()),
      dbUp,
      outboxPending: backlog?.pending ?? null,
      outboxDead: backlog?.dead ?? null,
    };
  }

  private async databaseAnswers(): Promise<boolean> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('metrics database probe timed out')), PROBE_TIMEOUT_MS);
      timer.unref();
    });
    try {
      await Promise.race([this.db.query('SELECT 1'), timeout]);
      return true;
    } catch {
      return false;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  private async outboxBacklog(): Promise<{ pending: number; dead: number } | null> {
    try {
      const rows = (await this.db.query(
        `SELECT status, count(*)::int AS count
         FROM delivery_outbox
         WHERE status IN ('pending', 'delivering', 'dead')
         GROUP BY status`,
      )) as Array<{ status: string; count: number | string }>;
      let pending = 0;
      let dead = 0;
      for (const row of rows) {
        if (typeof row.status !== 'string') continue;
        if (row.status === 'dead') dead += Number(row.count);
        else pending += Number(row.count);
      }
      return { pending, dead };
    } catch {
      return null;
    }
  }
}
