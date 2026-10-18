import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { SyncStateEntity } from '../../core/entities/sync-state.entity';

/**
 * Current-value state only: the last sync point and the backfill resume cursor.
 *
 * `lastRunAt` / `lastRunCount` / `lastRunStatus` used to live here, but a key/value
 * table that overwrites its own rows cannot answer "what happened on Tuesday" or
 * "has this ever failed", and cvefeed kept the equivalent values in memory where a
 * restart erased them. Run history now belongs to `sync_runs` (see SyncRunService).
 */
export const SyncStateKeys = {
  /** High-water mark for incremental sync: CVEs modified after this point. */
  lastSyncEnd: 'lastSyncEnd',
  /** Resume point for an interrupted backfill, so a retry continues rather than restarts. */
  backfillCursor: 'backfillCursor',
} as const;

@Injectable()
export class SyncStateRepository {
  constructor(
    @InjectRepository(SyncStateEntity) private readonly repo: Repository<SyncStateEntity>,
  ) {}

  async get(key: string): Promise<string | null> {
    const row = await this.repo.findOne({ where: { key } });
    return row?.value ?? null;
  }

  async set(key: string, value: string, manager?: EntityManager): Promise<void> {
    // `manager` lets the caller move the high-water mark in the same transaction that
    // publishes the event describing what moved, so the marker can never advance past
    // work whose announcement was lost.
    const repo = manager ? manager.getRepository(SyncStateEntity) : this.repo;
    await repo.save(repo.create({ key, value }));
  }

  async clear(key: string, manager?: EntityManager): Promise<void> {
    const repo = manager ? manager.getRepository(SyncStateEntity) : this.repo;
    await repo.delete({ key });
  }

  async getAll(): Promise<Record<string, string>> {
    const rows = await this.repo.find();
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  }
}