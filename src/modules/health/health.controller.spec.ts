import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HealthController } from './health.controller';

/** The controller only uses `query` on the injected DataSource. */
function controllerWith(query: (sql?: string) => Promise<unknown>): HealthController {
  return new HealthController({ query } as never);
}

describe('health probes', () => {
  it('answers liveness without touching the database', () => {
    let queries = 0;
    const controller = controllerWith(async () => {
      queries += 1;
      return [];
    });
    const body = controller.liveness();
    assert.equal(body.status, 'ok');
    assert.equal(typeof body.uptimeSeconds, 'number');
    assert.equal(queries, 0, 'liveness must not depend on a downstream system');
  });

  it('answers readiness when the database responds', async () => {
    const body = await controllerWith(async () => [{ '?column?': 1 }]).readiness();
    assert.equal(body.status, 'ok');
    assert.deepEqual(body.checks, { database: 'up' });
    assert.deepEqual(body.delivery, { pending: 0, dead: 0 });
  });

  it('reports the outbox backlog without failing readiness', async () => {
    const controller = controllerWith(async (sql: string) => {
      if (sql.includes('delivery_outbox')) {
        return [
          { status: 'pending', count: 4 },
          { status: 'delivering', count: 1 },
          { status: 'dead', count: 2 },
        ];
      }
      return [{ '?column?': 1 }];
    });
    const body = await controller.readiness();
    assert.deepEqual(body.delivery, { pending: 5, dead: 2 });
  });

  it('omits the backlog when the outbox table is not there', async () => {
    const controller = controllerWith(async (sql: string) => {
      if (sql.includes('delivery_outbox')) throw new Error('relation does not exist');
      return [{ '?column?': 1 }];
    });
    const body = await controller.readiness();
    assert.equal(body.status, 'ok');
    assert.equal(body.delivery, null);
  });

  it('answers 503 when the database fails', async () => {
    const controller = controllerWith(async () => {
      throw new Error('connection refused');
    });
    await assert.rejects(
      controller.readiness(),
      (error: unknown) => {
        const failure = error as { getStatus: () => number; getResponse: () => unknown };
        assert.equal(failure.getStatus(), 503);
        const body = failure.getResponse() as {
          status: string;
          checks: Record<string, string>;
          uptimeSeconds: number;
        };
        assert.equal(body.status, 'error');
        assert.deepEqual(body.checks, { database: 'down' });
        assert.equal(typeof body.uptimeSeconds, 'number');
        return true;
      },
    );
  });
});
