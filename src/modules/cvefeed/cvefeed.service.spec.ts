import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { DataSource, EntityManager, Repository } from 'typeorm';
import { CveEntity } from '../../core/entities/cve.entity';
import { SyncRunEntity, SyncRunKind, SyncRunStatus, SyncSource } from '../../core/entities/sync-run.entity';
import { CveFeedService } from './cvefeed.service';

function localDateTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function parseLocalDateTime(value: string): Date {
  const [date, time] = value.split(' ');
  const [year, month, day] = (date ?? '').split('-').map(Number);
  const [hour = 0, minute = 0, second = 0] = (time ?? '').split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute, second);
}

function successfulRun(before: string): SyncRunEntity {
  const finishedAt = new Date();
  return Object.assign(new SyncRunEntity(), {
    id: 9,
    source: SyncSource.CVEFEED,
    kind: SyncRunKind.DAILY,
    status: SyncRunStatus.SUCCEEDED,
    startedAt: finishedAt,
    finishedAt,
    heartbeatAt: finishedAt,
    durationMs: 1,
    processed: 0,
    added: 0,
    updated: 0,
    error: null,
    meta: { before },
    createdAt: finishedAt,
  });
}

function serviceWith(previous: SyncRunEntity | null) {
  const captured: { range?: [string, string]; meta?: Record<string, unknown>; latestCalls: number } = {
    latestCalls: 0,
  };
  const client = {
    fetchRange: async (after: string, before: string) => {
      captured.range = [after, before];
      return [];
    },
  };
  const runs = {
    latestSuccessful: async (source: SyncSource) => {
      assert.equal(source, SyncSource.CVEFEED);
      captured.latestCalls += 1;
      return previous;
    },
    begin: async (input: { meta?: Record<string, unknown> }) => {
      captured.meta = input.meta;
      return Object.assign(new SyncRunEntity(), { id: 1 });
    },
    heartbeat: async () => undefined,
    succeed: async () => undefined,
    fail: async () => undefined,
  };
  const dataSource = {
    transaction: async <T>(work: (manager: EntityManager) => Promise<T>) => work({} as EntityManager),
  };
  const service = new CveFeedService(
    client as never,
    {} as never,
    runs as never,
    {} as Repository<CveEntity>,
    dataSource as unknown as DataSource,
  );
  return { service, captured };
}

describe('CveFeedService incremental range', () => {
  it('resumes at the previous successful upper bound and ends at now', async () => {
    const priorEnd = '2026-10-21 09:15:30';
    const { service, captured } = serviceWith(successfulRun(priorEnd));
    const started = Date.now();

    await service.run();

    assert.deepEqual(captured.range?.[0], priorEnd);
    const end = parseLocalDateTime(captured.range?.[1] ?? '').getTime();
    assert.ok(end >= started - 1_000 && end <= Date.now(), 'range end should be the current time, not end-of-day');
    assert.equal(captured.meta?.after, priorEnd);
    assert.equal(captured.meta?.before, captured.range?.[1]);
    assert.equal(captured.latestCalls, 1);
  });

  it('uses today as the first-run fallback and does not request the rest of the day', async () => {
    const { service, captured } = serviceWith(null);
    const started = Date.now();

    await service.run();

    const start = parseLocalDateTime(captured.range?.[0] ?? '');
    assert.equal(start.getHours(), 0);
    assert.equal(start.getMinutes(), 0);
    const end = parseLocalDateTime(captured.range?.[1] ?? '').getTime();
    assert.ok(end >= started - 1_000 && end <= Date.now());
    assert.equal(captured.latestCalls, 1);
  });

  it('clamps a legacy future end-of-day checkpoint to now', async () => {
    const futureEnd = localDateTime(new Date(Date.now() + 24 * 60 * 60 * 1000));
    const { service, captured } = serviceWith(successfulRun(futureEnd));
    const started = Date.now();

    await service.run();

    const start = parseLocalDateTime(captured.range?.[0] ?? '').getTime();
    assert.ok(start >= started - 1_000 && start <= Date.now(), 'legacy future checkpoint must not pause sync');
  });

  it('keeps an explicitly requested range independent of the automatic checkpoint', async () => {
    const { service, captured } = serviceWith(successfulRun('2026-10-21 09:15:30'));

    await service.run('2026-10-01 00:00:00', '2026-10-02 00:00:00');

    assert.deepEqual(captured.range, ['2026-10-01 00:00:00', '2026-10-02 00:00:00']);
    assert.equal(captured.latestCalls, 0);
    assert.equal(captured.meta?.explicitRange, true);
  });
});
