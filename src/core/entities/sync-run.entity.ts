import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum SyncSource {
  NVD = 'nvd',
  CVEFEED = 'cvefeed',
  REDHAT = 'redhat',
}

export enum SyncRunKind {
  /** Scheduled or manual catch-up since the last successful sync point. */
  INCREMENTAL = 'incremental',
  /** Scheduled or manual cvefeed refresh. */
  DAILY = 'daily',
  /** Explicit historical backfill. */
  BACKFILL = 'backfill',
}

export enum SyncRunStatus {
  RUNNING = 'running',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
}

/**
 * Append-only ledger of every ingestion run attempt.
 *
 * This is deliberately separate from `sync_state`, which holds *current* values
 * (the last sync point, the backfill cursor). Those are single-valued state: the
 * cursor only means one thing, so overwriting it is correct. A run history is the
 * opposite — every attempt matters, including the ones that failed, and overwriting
 * is exactly the bug this table exists to fix.
 *
 * `sync_state.lastRunStatus` could only ever answer "what happened last time", and
 * it lived in memory for cvefeed, so a restart made a system with hundreds of
 * thousands of ingested CVEs report `lastStatus: "never"`.
 *
 * The partial unique index is what makes concurrency control correct. `running` is
 * a value in a row, so `SELECT ... then INSERT` is a race two processes can both
 * win. The index makes the claim itself atomic at the database level: a second
 * concurrent run of the same source cannot insert, regardless of how many app
 * instances or PM2 workers exist.
 */
@Entity('sync_runs')
@Index('sync_runs_running_source_uniq', ['source'], {
  unique: true,
  where: `"status" = 'running'`,
})
@Index('sync_runs_source_started_idx', ['source', 'startedAt'])
export class SyncRunEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: SyncSource })
  source: SyncSource;

  @Column({ type: 'enum', enum: SyncRunKind })
  kind: SyncRunKind;

  @Column({ type: 'enum', enum: SyncRunStatus })
  status: SyncRunStatus;

  @Column({ name: 'started_at', type: 'timestamptz' })
  startedAt: Date;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  /**
   * Refreshed while the run is doing work. A crashed process leaves `status:
   * running` behind forever, which would block every future run through the unique
   * index — so staleness is measured from this column, not from `startedAt`. Without
   * it a long backfill and a genuinely dead worker are indistinguishable.
   */
  @Column({ name: 'heartbeat_at', type: 'timestamptz' })
  heartbeatAt: Date;

  @Column({ name: 'duration_ms', type: 'int', nullable: true })
  durationMs: number | null;

  /** CVEs seen from the feed. Not all of them are written. */
  @Column({ type: 'int', default: 0 })
  processed: number;

  /** Newly inserted CVEs. Null when the source does not distinguish. */
  @Column({ type: 'int', nullable: true })
  added: number | null;

  /** Pre-existing CVEs whose fields changed. */
  @Column({ type: 'int', nullable: true })
  updated: number | null;

  @Column({ type: 'text', nullable: true })
  error: string | null;

  /** Source-specific context: window bounds, resume cursor, feed range. */
  @Column({ type: 'jsonb', nullable: true })
  meta: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}