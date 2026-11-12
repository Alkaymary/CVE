import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ConfigService } from '@nestjs/config';
import type { DataSource, Repository } from 'typeorm';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { ReferenceEntity } from '../../core/entities/reference.entity';
import { SyncRunEntity, SyncRunKind, SyncRunStatus, SyncSource } from '../../core/entities/sync-run.entity';
import { NvdSyncService } from './nvd-sync.service';
import { SyncStateKeys } from './sync-state.repository';

function successfulRun(to: string): SyncRunEntity {
  const finishedAt = new Date(to);
  return Object.assign(new SyncRunEntity(), {
    id: 4,
    source: SyncSource.NVD,
    kind: SyncRunKind.INCREMENTAL,
    status: SyncRunStatus.SUCCEEDED,
    startedAt: finishedAt,
    finishedAt,
    heartbeatAt: finishedAt,
    durationMs: 1,
    processed: 0,
    added: null,
    updated: null,
    error: null,
    meta: { to },
    createdAt: finishedAt,
  });
}

function serviceWith(stateValue: string | null, previousRun: SyncRunEntity | null = null) {
  const captured: {
    range?: { lastModStartDate?: string; lastModEndDate?: string };
    meta?: Record<string, unknown>;
    checkpoint?: string;
    latestCalls: number;
  } = { latestCalls: 0 };
  const client = {
    fetchPage: async (query: { lastModStartDate?: string; lastModEndDate?: string }) => {
      captured.range = query;
      return { totalResults: 0, resultsPerPage: 2000, vulnerabilities: [] };
    },
  };
  const syncState = {
    get: async (key: string) => key === SyncStateKeys.lastSyncEnd ? stateValue : null,
    set: async (key: string, value: string) => {
      if (key === SyncStateKeys.lastSyncEnd) captured.checkpoint = value;
    },
    clear: async () => undefined,
    getAll: async () => ({}),
  };
  const runs = {
    latestSuccessful: async (source: SyncSource) => {
      assert.equal(source, SyncSource.NVD);
      captured.latestCalls += 1;
      return previousRun;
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
    transaction: async <T>(work: (manager: never) => Promise<T>) => work({} as never),
  };
  const service = new NvdSyncService(
    client as never,
    new ConfigService({ nvd: { resultsPerPage: 2000 } }),
    syncState as never,
    { emitDurable: async () => undefined, emit: async () => undefined } as never,
    runs as never,
    {} as Repository<CveEntity>,
    {} as Repository<CpeEntity>,
    {} as Repository<ReferenceEntity>,
    dataSource as unknown as DataSource,
  );
  return { service, captured };
}

describe('NvdSyncService incremental range', () => {
  it('resumes from the stored checkpoint and advances only through the fetched end', async () => {
    const previous = '2026-10-21T09:15:30.000';
    const { service, captured } = serviceWith(previous);

    await service.runIncremental();

    assert.equal(captured.range?.lastModStartDate, previous.replace('Z', ''));
    assert.equal(captured.meta?.resumeFrom, previous);
    assert.equal(captured.meta?.from, '2026-10-21T09:15:30.000Z', 'legacy state is interpreted as UTC');
    assert.equal(
      captured.checkpoint,
      new Date(String(captured.meta?.to)).toISOString(),
      'checkpoint must equal the queried upper bound, not the later completion time',
    );
    assert.equal(captured.latestCalls, 0);
  });

  it('uses the last successful ledger range when the state key is missing', async () => {
    const previous = '2026-10-21T09:15:30.000Z';
    const { service, captured } = serviceWith(null, successfulRun(previous));

    await service.runIncremental();

    assert.equal(captured.meta?.resumeFrom, previous);
    assert.equal(captured.range?.lastModStartDate, previous.replace('Z', ''));
    assert.equal(captured.latestCalls, 1);
  });
});
