import { Controller, Get, Header, Inject, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Public } from '../auth/decorators';

/**
 * A readiness probe must answer, not hang: a database that accepts the TCP
 * connection and then stalls would otherwise hold the probe open past the
 * orchestrator's timeout and look like a dead process instead of a sick one.
 */
const DATABASE_TIMEOUT_MS = 2_000;

/** Informational outbox backlog, never a pass/fail signal on its own. */
interface DeliveryBacklog {
  pending: number;
  dead: number;
}

/**
 * Liveness and readiness for the container and for an external monitor.
 *
 * Liveness says the process is running and answering. Readiness says it can
 * actually serve requests, which for CVEM means the control database is
 * reachable. Neither endpoint exposes configuration, versions or tenant data, so
 * they stay `@Public()`: an orchestrator has no bearer token.
 */
@Controller('health')
export class HealthController {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  /** Liveness: no dependency is touched, so a database outage is not a restart signal. */
  @Public()
  @Get()
  @Header('Cache-Control', 'no-store')
  liveness(): { status: 'ok'; uptimeSeconds: number } {
    return { status: 'ok', uptimeSeconds: Math.round(process.uptime()) };
  }

  /** Readiness: 200 only when the database answers a trivial query in time. */
  @Public()
  @Get('ready')
  @Header('Cache-Control', 'no-store')
  async readiness(): Promise<{
    status: 'ok';
    checks: { database: 'up' };
    delivery: DeliveryBacklog | null;
    uptimeSeconds: number;
  }> {
    const up = await this.databaseAnswers();
    if (!up) {
      throw new ServiceUnavailableException({
        status: 'error',
        checks: { database: 'down' },
        delivery: null,
        uptimeSeconds: Math.round(process.uptime()),
      });
    }
    return {
      status: 'ok',
      checks: { database: 'up' },
      delivery: await this.deliveryBacklog(),
      uptimeSeconds: Math.round(process.uptime()),
    };
  }

  /**
   * Outbox backlog, the number an operator cares about before calling a deploy
   * finished: how many deliveries still owe a send and how many have given up.
   * Informational only — it never fails readiness, and it is omitted on a fresh
   * database that has no outbox table yet.
   */
  private async deliveryBacklog(): Promise<DeliveryBacklog | null> {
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

  private async databaseAnswers(): Promise<boolean> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('database probe timed out')), DATABASE_TIMEOUT_MS);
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
}
