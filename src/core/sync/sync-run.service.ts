import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, QueryFailedError, Repository } from 'typeorm';
import {
  SyncRunEntity,
  SyncRunKind,
  SyncRunStatus,
  SyncSource,
} from '../entities/sync-run.entity';
import { DomainEvents } from '../events/domain-events';
import { SYNC_STARTED, SYNC_SUCCEEDED, SYNC_FAILED, toSyncEvent } from '../events/operational-events';

export interface RunCounts {
  processed?: number;
  added?: number;
  updated?: number;
}

export interface RunView {
  id: number;
  source: SyncSource;
  kind: SyncRunKind;
  status: SyncRunStatus;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  processed: number;
  added: number | null;
  updated: number | null;
  error: string | null;
  meta: Record<string, unknown> | null;
}

/** Thrown when a run for the same source is already active. Carries that run. */
export class SyncAlreadyRunningError extends Error {
  constructor(
    readonly source: SyncSource,
    readonly active: SyncRunEntity,
  ) {
    super(
      `A ${source} sync is already running (run #${active.id}, started ${active.startedAt.toISOString()})`,
    );
    this.name = 'SyncAlreadyRunningError';
  }
}

/** Postgres unique-violation. */
function isUniqueViolation(error: unknown): boolean {
  return error instanceof QueryFailedError && (error as { driverError?: { code?: string } }).driverError?.code === '23505';
}

/**
 * Ledger of ingestion runs, and the authority on whether a source may run.
 *
 * Ingestion previously kept a `private running = false` flag. That was wrong in
 * three ways that all showed up in production-shaped situations: it did not survive
 * a restart, it was per-process (so two instances, or a PM2 cluster, could each run
 * a sync concurrently), and `assertIdle()` followed by setting the flag left a window
 * where a second request could start a duplicate run.
 *
 * Correctness now rests on the database: the partial unique index admits one
 * `running` row per source, so `begin()` is the single decision point and it is
 * atomic. The in-memory flag is gone.
 */
@Injectable()
export class SyncRunService {
  private readonly logger = new Logger(SyncRunService.name);
  private readonly staleMs: number;
  private readonly historyLimit: number;

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(SyncRunEntity)
    private readonly repo: Repository<SyncRunEntity>,
    private readonly events: DomainEvents,
  ) {
    const staleMinutes = this.config.get<number>('sync.staleMinutes') ?? 30;
    this.staleMs = Math.max(staleMinutes, 1) * 60_000;
    this.historyLimit = Math.max(this.config.get<number>('sync.historyLimit') ?? 50, 1);
  }

  /**
   * Claim the right to run `source`. Atomic: concurrent callers cannot both win.
   *
   * A run whose heartbeat has gone quiet is reaped and marked failed before the
   * claim is retried, so a killed process cannot block ingestion forever.
   */
  async begin(input: {
    source: SyncSource;
    kind: SyncRunKind;
    meta?: Record<string, unknown>;
  }): Promise<SyncRunEntity> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const now = new Date();
      try {
        const saved = await this.repo.manager.transaction(async (manager) => {
          const repo = manager.getRepository(SyncRunEntity);
          const run = await repo.save(repo.create({
            source: input.source,
            kind: input.kind,
            status: SyncRunStatus.RUNNING,
            startedAt: now,
            heartbeatAt: now,
            meta: input.meta ?? null,
          }));
          await this.events.emitDurable(SYNC_STARTED, toSyncEvent(run), manager);
          return run;
        });
        this.logger.log(`Run #${saved.id} started (${input.source}/${input.kind})`);
        return saved;
      } catch (error) {
        if (!isUniqueViolation(error)) {
          throw error;
        }

        // Someone holds the claim. Decide whether they are alive or abandoned.
        const active = await this.findActive(input.source);
        if (!active) {
          continue; // Released between our failed insert and this read; retry.
        }
        if (!this.isStale(active)) {
          throw new SyncAlreadyRunningError(input.source, active);
        }

        this.logger.warn(
          `Reaping abandoned run #${active.id} (${input.source}): no heartbeat since ` +
            `${active.heartbeatAt.toISOString()}`,
        );
        if (!(await this.markAbandoned(active))) {
          // It heartbeated since we read it, so it is alive and still holds the
          // claim. Retrying re-reads it and reports "already running" rather than
          // stealing a live claim.
          this.logger.warn(
            `Run #${active.id} (${input.source}) heartbeated while being reaped; ` +
              `leaving its claim alone`,
          );
          continue;
        }
      }
    }

    const active = await this.findActive(input.source);
    throw new SyncAlreadyRunningError(
      input.source,
      active ?? this.emptyRun(input.source),
    );
  }

  /** Record that work is still happening. Does not extend the lease beyond staleness. */
  async heartbeat(runId: number): Promise<void> {
    await this.repo.update(
      { id: runId, status: SyncRunStatus.RUNNING },
      { heartbeatAt: new Date() },
    );
  }

  async succeed(runId: number, counts: RunCounts = {}): Promise<void> {
    await this.finish(runId, SyncRunStatus.SUCCEEDED, counts, null);
  }

  async fail(runId: number, error: unknown): Promise<void> {
    const message =
      (error instanceof Error ? error.message : String(error)) || 'unknown error';
    await this.finish(runId, SyncRunStatus.FAILED, {}, message.slice(0, 4000));
  }

  async isActive(source: SyncSource): Promise<boolean> {
    return (await this.findActive(source)) !== null;
  }

  /**
   * Reap a stale running row for `source`, if one exists. Returns true when a run
   * was marked abandoned.
   *
   * Scheduled syncs must call this before their `isRunning()` guard: the guard
   * otherwise skips forever on a stale row, and the reap inside `begin()` is never
   * reached because the guard short-circuits before it.
   */
  async reapStale(source: SyncSource): Promise<boolean> {
    const active = await this.findActive(source);
    if (!active || !this.isStale(active)) return false;
    this.logger.warn(
      `Reaping abandoned run #${active.id} (${source}): no heartbeat since ` +
        `${active.heartbeatAt.toISOString()}`,
    );
    return this.markAbandoned(active);
  }

  async findActive(source: SyncSource): Promise<SyncRunEntity | null> {
    return this.repo.findOne({ where: { source, status: SyncRunStatus.RUNNING } });
  }

  /** Most recent run of any status, for a status endpoint. */
  async latest(source: SyncSource): Promise<SyncRunEntity | null> {
    return this.repo.findOne({ where: { source }, order: { startedAt: 'DESC' } });
  }

  /** Most recent completed success, used as the resume point for incremental syncs. */
  async latestSuccessful(source: SyncSource): Promise<SyncRunEntity | null> {
    return this.repo.findOne({
      where: { source, status: SyncRunStatus.SUCCEEDED },
      order: { startedAt: 'DESC' },
    });
  }

  async history(
    source?: SyncSource,
    limit?: number,
  ): Promise<SyncRunEntity[]> {
    const take = Math.min(Math.max(limit ?? this.historyLimit, 1), 200);
    return this.repo.find({
      where: source ? { source } : {},
      order: { startedAt: 'DESC' },
      take,
    });
  }

  /** Run succeeded and finished, with duration recorded. */
  private async finish(
    runId: number,
    status: SyncRunStatus.SUCCEEDED | SyncRunStatus.FAILED,
    counts: RunCounts,
    error: string | null,
  ): Promise<void> {
    await this.repo.manager.transaction(async (manager) => {
      const repo = manager.getRepository(SyncRunEntity);
      const run = await repo.findOne({ where: { id: runId } });
      if (!run) {
        this.logger.warn(`Cannot finish run #${runId}: row not found`);
        return;
      }
      const finishedAt = new Date();
      const durationMs = finishedAt.getTime() - run.startedAt.getTime();
      // Guard on `running`: a late worker must not overwrite an already reaped run.
      const patch = {
        status, finishedAt, heartbeatAt: finishedAt, durationMs,
        processed: counts.processed ?? run.processed,
        added: counts.added === undefined ? run.added : counts.added,
        updated: counts.updated === undefined ? run.updated : counts.updated,
        error,
      };
      const result = await repo.update(
        { id: runId, status: SyncRunStatus.RUNNING },
        patch,
      );
      if ((result.affected ?? 0) === 0) {
        this.logger.warn(
          `Run #${runId} was already ${run.status}; ignoring ${status} completion`,
        );
        return;
      }
      await this.events.emitDurable(
        status === SyncRunStatus.SUCCEEDED ? SYNC_SUCCEEDED : SYNC_FAILED,
        toSyncEvent(Object.assign(run, patch)), manager,
      );
      this.logger.log(
        `Run #${runId} ${status} in ${durationMs}ms${error ? `: ${error}` : ''}`,
      );
    });
  }

  /**
   * Reap an abandoned run. Returns false when the run proved to still be alive.
   *
   * The staleness re-check belongs in the UPDATE, not just the caller's read: the
   * holder can heartbeat between our read and this write, and reaping a live run
   * would release its claim while it is still ingesting — letting a second run
   * start on the same source. That is precisely the concurrent-ingest failure this
   * ledger exists to prevent, so the reap has to be a conditional write.
   */
  private async markAbandoned(run: SyncRunEntity): Promise<boolean> {
    return this.repo.manager.transaction(async (manager) => {
      const finishedAt = new Date();
      const staleBefore = new Date(finishedAt.getTime() - this.staleMs);
      const patch = {
        status: SyncRunStatus.FAILED,
        finishedAt,
        heartbeatAt: finishedAt,
        durationMs: finishedAt.getTime() - run.startedAt.getTime(),
        error: 'abandoned: worker died without completing the run',
      };
      const result = await manager.getRepository(SyncRunEntity).update(
        {
          id: run.id,
          status: SyncRunStatus.RUNNING,
          heartbeatAt: LessThanOrEqual(staleBefore),
        },
        patch,
      );
      if ((result.affected ?? 0) === 0) return false;
      await this.events.emitDurable(SYNC_FAILED, toSyncEvent(Object.assign(run, patch)), manager);
      return true;
    });
  }

  private isStale(run: SyncRunEntity): boolean {
    return Date.now() - run.heartbeatAt.getTime() > this.staleMs;
  }

  private emptyRun(source: SyncSource): SyncRunEntity {
    const now = new Date();
    return Object.assign(new SyncRunEntity(), {
      id: 0,
      source,
      kind: SyncRunKind.INCREMENTAL,
      status: SyncRunStatus.RUNNING,
      startedAt: now,
      heartbeatAt: now,
      finishedAt: null,
      durationMs: null,
      processed: 0,
      added: null,
      updated: null,
      error: null,
      meta: null,
      createdAt: now,
    });
  }
}

/** Shape sent to clients. Keeps entity columns out of the wire format. */
export function toRunView(run: SyncRunEntity): RunView {
  return {
    id: run.id,
    source: run.source,
    kind: run.kind,
    status: run.status,
    startedAt: run.startedAt.toISOString(),
    finishedAt: run.finishedAt ? run.finishedAt.toISOString() : null,
    durationMs: run.durationMs,
    processed: run.processed,
    added: run.added,
    updated: run.updated,
    error: run.error,
    meta: run.meta,
  };
}
