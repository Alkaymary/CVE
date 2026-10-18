import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConfigService } from '@nestjs/config';
import { QueryFailedError, type Repository } from 'typeorm';
import {
  SyncRunEntity,
  SyncRunKind,
  SyncRunStatus,
  SyncSource,
} from '../entities/sync-run.entity';
import {
  SyncAlreadyRunningError,
  SyncRunService,
  toRunView,
} from './sync-run.service';

/**
 * Regression coverage for the run ledger that decides whether an ingest may start.
 *
 * ADR-0004 documents two real bugs found while building this, and both were the same
 * shape of mistake: a read that decided something, followed by a write that assumed the
 * decision still held.
 *
 *   1. Reaping checked staleness, then wrote unconditionally. The holder can heartbeat in
 *      between, so that update reaped a *live* run and released its claim while it was
 *      still ingesting.
 *   2. `finish()` wrote unconditionally, so a late completion from a reaped worker
 *      overwrote the recorded failure.
 *
 * Both fixes are a conditional write, and both are invisible to the type checker. The
 * original probes were thrown away after verifying the implementation, which left these
 * properties with zero coverage: any later edit to `SyncRunService` could reintroduce
 * either bug and still compile, still typecheck, and still pass every other test here.
 *
 * The repository is faked rather than run against Postgres so the races are *forced*
 * instead of waited for. `FakeSyncRunRepo` deliberately reproduces the two database
 * guarantees the service relies on:
 *
 *   - `sync_runs_running_source_uniq`, the partial unique index, enforced by rejecting a
 *     `running` insert for a source that already has one, as Postgres does with 23505.
 *   - conditional `UPDATE`, where a row that no longer matches the criteria is not
 *     modified and `affected` comes back 0. This is what makes a late reap or a late
 *     completion harmless instead of destructive.
 *
 * A real database still exercises what a fake cannot: the index itself and cross-process
 * behaviour. That was verified separately by the cross-process probe in ADR-0004.
 */

/** Postgres 23505, as `SyncRunService.isUniqueViolation()` detects it. */
function uniqueViolation(): QueryFailedError {
  return new QueryFailedError(
    'INSERT INTO sync_runs ...',
    [],
    Object.assign(new Error('duplicate key value violates unique constraint'), {
      code: '23505',
    }),
  );
}

/** Some other database fault, which must not be mistaken for a lost claim race. */
function connectionFailure(): QueryFailedError {
  return new QueryFailedError(
    'INSERT INTO sync_runs ...',
    [],
    Object.assign(new Error('connection terminated'), { code: '08006' }),
  );
}

/**
 * A `FindOperator` criterion (`LessThanOrEqual`) compared the way SQL would.
 * Duck-typed on `_type`/`_value`, which is what TypeORM 0.3 stores.
 */
function matchesCriterion(actual: unknown, expected: unknown): boolean {
  if (
    expected !== null &&
    typeof expected === 'object' &&
    '_type' in (expected as object) &&
    '_value' in (expected as object)
  ) {
    const operator = (expected as { _type: string })._type;
    const bound = new Date((expected as { _value: Date | string })._value).getTime();
    const value = new Date(actual as Date).getTime();
    switch (operator) {
      case 'lessThanOrEqual':
        return value <= bound;
      case 'lessThan':
        return value < bound;
      case 'moreThanOrEqual':
        return value >= bound;
      case 'moreThan':
        return value > bound;
      default:
        throw new Error(`FakeSyncRunRepo does not model the "${operator}" operator`);
    }
  }
  return actual === expected;
}

class FakeSyncRunRepo {
  rows: SyncRunEntity[] = [];
  saveCalls = 0;
  /** `take` from the most recent `find()`, to assert limit clamping. */
  lastFindTake: number | undefined;

  private nextId = 1;

  create(partial: Partial<SyncRunEntity>): SyncRunEntity {
    return Object.assign(new SyncRunEntity(), {
      finishedAt: null,
      durationMs: null,
      processed: 0,
      added: null,
      updated: null,
      error: null,
      meta: null,
      ...partial,
    });
  }

  async save(run: SyncRunEntity): Promise<SyncRunEntity> {
    this.saveCalls += 1;
    // The partial unique index: at most one `running` row per source.
    if (
      run.status === SyncRunStatus.RUNNING &&
      this.rows.some((row) => row.source === run.source && row.status === SyncRunStatus.RUNNING)
    ) {
      throw uniqueViolation();
    }
    // A serial primary key of 0 is "not yet persisted", matching Postgres. `SyncRunService`
    // relies on this: its placeholder run uses id 0 and must never collide with a real row.
    if (!run.id) {
      run.id = this.nextId++;
      run.createdAt = new Date();
      this.rows.push(run);
    } else {
      const existing = this.rows.find((row) => row.id === run.id);
      if (existing) Object.assign(existing, run);
    }
    return run;
  }

  async update(criteria: Record<string, unknown>, patch: Partial<SyncRunEntity>) {
    const keys = Object.keys(criteria);
    let affected = 0;
    for (const row of this.rows) {
      const matches = keys.every((key) =>
        matchesCriterion((row as unknown as Record<string, unknown>)[key], criteria[key]),
      );
      if (matches) {
        Object.assign(row, patch);
        affected += 1;
      }
    }
    return { affected, raw: [], generatedMaps: [] };
  }

  async findOne(options: { where?: Record<string, unknown> }) {
    const where = options?.where ?? {};
    return this.rows.find((row) =>
      Object.entries(where).every(([key, value]) =>
        matchesCriterion((row as unknown as Record<string, unknown>)[key], value),
      ),
    ) ?? null;
  }

  async find(options: { where?: Record<string, unknown>; order?: Record<string, string>; take?: number }) {
    const where = options?.where ?? {};
    const rows = this.rows.filter((row) =>
      Object.entries(where).every(([key, value]) =>
        matchesCriterion((row as unknown as Record<string, unknown>)[key], value),
      ),
    );
    rows.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
    this.lastFindTake = options?.take;
    return rows.slice(0, options?.take ?? rows.length);
  }

  /** Row as stored, for asserting what the database would actually hold. */
  stored(id: number): SyncRunEntity {
    const row = this.rows.find((candidate) => candidate.id === id);
    assert.ok(row, `expected a stored row #${id}`);
    return row;
  }

  asRepository(): Repository<SyncRunEntity> {
    return this as unknown as Repository<SyncRunEntity>;
  }
}

/**
 * Refreshes the row's heartbeat just before a conditional reap lands, reproducing the
 * holder proving liveness between the service's staleness read and its UPDATE.
 */
class HeartbeatingOnReapRepo extends FakeSyncRunRepo {
  armed = false;

  override async update(criteria: Record<string, unknown>, patch: Partial<SyncRunEntity>) {
    if (
      this.armed &&
      criteria.status === SyncRunStatus.RUNNING &&
      'heartbeatAt' in criteria &&
      criteria.heartbeatAt !== undefined
    ) {
      const row = this.rows.find((candidate) => candidate.id === criteria.id);
      if (row) row.heartbeatAt = new Date();
    }
    return super.update(criteria, patch);
  }
}

const MINUTE = 60_000;

/** A `running` row whose heartbeat went quiet before the current time. */
function staleRun(source = SyncSource.NVD, ageMs = 60 * MINUTE): SyncRunEntity {
  const now = Date.now();
  return Object.assign(new SyncRunEntity(), {
    id: 0,
    source,
    kind: SyncRunKind.INCREMENTAL,
    status: SyncRunStatus.RUNNING,
    startedAt: new Date(now - ageMs - 5 * MINUTE),
    heartbeatAt: new Date(now - ageMs),
    finishedAt: null,
    durationMs: null,
    processed: 0,
    added: null,
    updated: null,
    error: null,
    meta: null,
    createdAt: new Date(now - ageMs - 5 * MINUTE),
  });
}

function serviceWith(
  repo: FakeSyncRunRepo,
  config: { staleMinutes?: number; historyLimit?: number } = {},
): SyncRunService {
  const configService = new ConfigService({
    sync: { staleMinutes: config.staleMinutes ?? 30, historyLimit: config.historyLimit ?? 50 },
  });
  return new SyncRunService(configService, repo.asRepository());
}

async function rejects(promise: Promise<unknown>): Promise<Error> {
  try {
    await promise;
  } catch (error) {
    return error as Error;
  }
  assert.fail('expected the promise to reject');
}

describe('SyncRunService.begin', () => {
  it('claims the source and stamps both start and heartbeat', async () => {
    const repo = new FakeSyncRunRepo();
    const run = await serviceWith(repo).begin({
      source: SyncSource.CVEFEED,
      kind: SyncRunKind.DAILY,
    });

    assert.equal(run.source, SyncSource.CVEFEED);
    assert.equal(run.status, SyncRunStatus.RUNNING);
    assert.equal(repo.rows.length, 1);
    // Staleness is measured from heartbeat, so it must exist from the moment of the claim.
    assert.ok(run.heartbeatAt instanceof Date);
    assert.equal(run.heartbeatAt.getTime(), run.startedAt.getTime());
    assert.equal(run.finishedAt, null);
  });

  it('refuses a second run while a live one holds the claim', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const first = await service.begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL });

    const error = await rejects(
      service.begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL }),
    );

    assert.ok(error instanceof SyncAlreadyRunningError);
    assert.equal(error.source, SyncSource.NVD);
    // The error must carry the holder so the controller can report which run is active.
    assert.equal(error.active.id, first.id);
    assert.equal(repo.rows.length, 1, 'no second row should be written');
  });

  it('claims are per source, so cvefeed is not blocked by a running nvd', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    await service.begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL });

    const cvefeed = await service.begin({
      source: SyncSource.CVEFEED,
      kind: SyncRunKind.DAILY,
    });

    assert.equal(cvefeed.source, SyncSource.CVEFEED);
    assert.equal(cvefeed.status, SyncRunStatus.RUNNING);
  });

  it('reaps an abandoned run and then claims the source', async () => {
    const repo = new FakeSyncRunRepo();
    const abandoned = repo.create(staleRun());
    await repo.save(abandoned);

    const fresh = await serviceWith(repo).begin({
      source: SyncSource.NVD,
      kind: SyncRunKind.INCREMENTAL,
    });

    const reaped = repo.stored(abandoned.id);
    assert.equal(reaped.status, SyncRunStatus.FAILED);
    assert.match(String(reaped.error), /^abandoned: /);
    assert.ok(reaped.finishedAt, 'a reaped run is finished, not left open');
    assert.notEqual(fresh.id, abandoned.id);
    assert.equal(fresh.status, SyncRunStatus.RUNNING);
  });

  it('does NOT reap a run that heartbeats between the staleness read and the write', async () => {
    const repo = new HeartbeatingOnReapRepo();
    const abandoned = repo.create(staleRun());
    await repo.save(abandoned);
    repo.armed = true;

    const error = await rejects(
      serviceWith(repo).begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL }),
    );

    // The whole point of the conditional write: a run that proved liveness keeps its claim.
    const survivor = repo.stored(abandoned.id);
    assert.equal(survivor.status, SyncRunStatus.RUNNING, 'a live run must not be reaped');
    assert.equal(survivor.error, null);
    assert.equal(repo.rows.length, 1, 'no replacement run may start alongside it');
    assert.ok(error instanceof SyncAlreadyRunningError);
  });

  it('retries the claim when the holder released it between insert and read', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const holder = repo.create(staleRun());
    await repo.save(holder);
    // First insert fails, but the holder has closed out before we read for staleness.
    const originalFindOne = repo.findOne.bind(repo);
    let reads = 0;
    repo.findOne = async (options) => {
      reads += 1;
      if (reads === 1) return null;
      return originalFindOne(options);
    };

    const run = await service.begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL });

    assert.equal(run.status, SyncRunStatus.RUNNING);
    assert.ok(repo.saveCalls >= 2, 'the claim is retried after the vanished holder');
  });

  it('propagates a database fault that is not a lost claim race', async () => {
    const repo = new FakeSyncRunRepo();
    repo.save = async () => {
      throw connectionFailure();
    };
    const service = serviceWith(repo);

    const error = await rejects(
      service.begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL }),
    );

    assert.match(error.message, /connection terminated/);
    assert.equal(repo.saveCalls, 0, 'must not retry an unrelated database fault');
  });
});

describe('SyncRunService completion', () => {
  it('records success with duration and counts', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const run = await service.begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL });

    await service.succeed(run.id, { processed: 1492, added: 3, updated: 4 });

    const stored = repo.stored(run.id);
    assert.equal(stored.status, SyncRunStatus.SUCCEEDED);
    assert.equal(stored.processed, 1492);
    assert.equal(stored.added, 3);
    assert.equal(stored.updated, 4);
    assert.equal(stored.error, null);
    assert.ok(stored.finishedAt);
    assert.ok((stored.durationMs ?? -1) >= 0);
  });

  it('ignores a late success for a run that was already reaped', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const abandoned = repo.create(staleRun());
    await repo.save(abandoned);
    // The reap closes it, then the original worker reports success far too late.
    await service.begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL });

    await service.succeed(abandoned.id, { processed: 500 });

    const stored = repo.stored(abandoned.id);
    assert.equal(stored.status, SyncRunStatus.FAILED, 'the recorded outcome is not rewritten');
    assert.match(String(stored.error), /^abandoned: /);
    assert.notEqual(stored.processed, 500);
  });

  it('records failure with the message, truncated to the column limit', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const run = await service.begin({ source: SyncSource.CVEFEED, kind: SyncRunKind.DAILY });

    await service.fail(run.id, new Error('x'.repeat(5000)));

    const stored = repo.stored(run.id);
    assert.equal(stored.status, SyncRunStatus.FAILED);
    assert.equal((stored.error ?? '').length, 4000);
  });

  it('falls back to a usable message for an empty error', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const run = await service.begin({ source: SyncSource.CVEFEED, kind: SyncRunKind.DAILY });

    await service.fail(run.id, '');

    assert.equal(repo.stored(run.id).error, 'unknown error');
  });

  it('does not throw when finishing a run whose row is gone', async () => {
    const repo = new FakeSyncRunRepo();
    await serviceWith(repo).succeed(9999, { processed: 1 });
    assert.equal(repo.rows.length, 0);
  });
});

describe('SyncRunService.heartbeat', () => {
  it('refreshes a running run', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const run = repo.create(staleRun(SyncSource.NVD, 5 * MINUTE));
    await repo.save(run);
    // Capture before: the fake stores the same object reference it was handed, so
    // `run.heartbeatAt` would be mutated along with the row.
    const before = repo.stored(run.id).heartbeatAt.getTime();

    await service.heartbeat(run.id);

    const after = repo.stored(run.id).heartbeatAt.getTime();
    assert.ok(after > before, 'heartbeat must move forward');
    assert.ok(
      Date.now() - after < MINUTE,
      'a heartbeat resets staleness rather than extending the lease backwards',
    );
  });

  it('cannot reopen a closed run', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const run = repo.create(staleRun());
    await repo.save(run);
    await service.fail(run.id, new Error('done'));
    const closed = repo.stored(run.id).finishedAt;

    await service.heartbeat(run.id);

    const stored = repo.stored(run.id);
    assert.equal(stored.status, SyncRunStatus.FAILED);
    assert.equal(stored.finishedAt?.getTime(), closed?.getTime(), 'heartbeat must not revive it');
  });
});

describe('SyncRunService queries', () => {
  async function seed(repo: FakeSyncRunRepo, source: SyncSource): Promise<void> {
    for (let i = 0; i < 5; i += 1) {
      await repo.save(
        repo.create({
          source,
          kind: SyncRunKind.INCREMENTAL,
          status: SyncRunStatus.SUCCEEDED,
          startedAt: new Date(Date.now() - i * MINUTE),
          heartbeatAt: new Date(Date.now() - i * MINUTE),
          processed: i,
        }),
      );
    }
  }

  it('returns history newest first and clamps the limit', async () => {
    const repo = new FakeSyncRunRepo();
    await seed(repo, SyncSource.NVD);
    const service = serviceWith(repo);

    const cappedHigh = await service.history(SyncSource.NVD, 9999);
    assert.equal(repo.lastFindTake, 200, 'limit is capped at 200');

    const clampedLow = await service.history(SyncSource.NVD, 0);
    assert.equal(repo.lastFindTake, 1, 'limit has a floor of 1');

    assert.equal(cappedHigh.length, 5);
    // Seeded newest-first by `startedAt`, so `processed: 0` is the newest row. Insertion
    // order is the inverse here, so ids cannot be used to check ordering.
    assert.equal(cappedHigh[0].processed, 0, 'newest first');
    assert.equal(
      cappedHigh.every((row, i) => i === 0 || cappedHigh[i - 1].startedAt >= row.startedAt),
      true,
      'history is ordered by startedAt descending',
    );
    assert.equal(clampedLow.length, 1);
  });

  it('falls back to the configured history limit', async () => {
    const repo = new FakeSyncRunRepo();
    await seed(repo, SyncSource.NVD);

    await serviceWith(repo, { historyLimit: 3 }).history(SyncSource.NVD);

    assert.equal(repo.lastFindTake, 3);
  });

  it('reports activity and the latest run for a source', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);

    assert.equal(await service.isActive(SyncSource.NVD), false);
    const run = await service.begin({ source: SyncSource.NVD, kind: SyncRunKind.INCREMENTAL });

    assert.equal(await service.isActive(SyncSource.NVD), true);
    assert.equal((await service.latest(SyncSource.NVD))?.id, run.id);
    await service.fail(run.id, new Error('boom'));
    assert.equal(await service.isActive(SyncSource.NVD), false);
    assert.equal((await service.latest(SyncSource.NVD))?.status, SyncRunStatus.FAILED);
  });
});

describe('toRunView', () => {
  it('exposes the wire shape without entity internals', async () => {
    const repo = new FakeSyncRunRepo();
    const service = serviceWith(repo);
    const run = await service.begin({
      source: SyncSource.NVD,
      kind: SyncRunKind.INCREMENTAL,
      meta: { from: '2026-10-05' },
    });
    await service.succeed(run.id, { processed: 10, added: 1 });

    const view = toRunView(repo.stored(run.id));

    assert.deepEqual(Object.keys(view).sort(), [
      'added',
      'durationMs',
      'error',
      'finishedAt',
      'id',
      'kind',
      'meta',
      'processed',
      'source',
      'startedAt',
      'status',
      'updated',
    ]);
    assert.equal(view.meta && 'from' in view.meta, true);
    assert.equal('heartbeatAt' in view, false, 'entity internals stay off the wire');
    assert.equal('createdAt' in view, false);
    assert.equal(typeof view.startedAt, 'string');
  });
});