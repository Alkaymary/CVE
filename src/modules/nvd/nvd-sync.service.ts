import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, DataSource, In, Repository } from 'typeorm';
import { SyncRunKind, SyncSource } from '../../core/entities/sync-run.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { ReferenceEntity } from '../../core/entities/reference.entity';
import { CORPUS_CHANGED, DomainEvents } from '../../core/events/domain-events';
import {
  CpeVersionRange,
  VULNERABILITY_CREATED,
  VULNERABILITY_UPDATED,
  toVulnerabilityEvent,
} from '../../core/events/resource-events';
import { RunView, SyncRunService, toRunView } from '../../core/sync/sync-run.service';
import { NvdApiClient } from './nvd-api.client';
import {
  CpeRow,
  cpeIdentity,
  MappedCve,
  mapNvdCve,
  referenceIdentity,
  RefRow,
} from './nvd.mapper';
import { SyncStateKeys, SyncStateRepository } from './sync-state.repository';
import { NvdCve, NvdQuery } from './nvd.types';

export interface SyncStatus {
  running: boolean;
  state: Record<string, string>;
  lastRun: RunView | null;
}

const FIRST_RUN_LOOKBACK_DAYS = 7;
const WINDOW_DAYS = 119;
const DAY_MS = 86400_000;
const INSERT_CHUNK = 500;

interface PendingNew {
  cveId: string;
  cpes: CpeRow[];
  refs: RefRow[];
}

interface PendingChildren {
  id: number;
  cpes: CpeRow[];
  refs: RefRow[];
}

@Injectable()
export class NvdSyncService {
  private readonly logger = new Logger(NvdSyncService.name);

  constructor(
    private readonly client: NvdApiClient,
    private readonly config: ConfigService,
    private readonly syncState: SyncStateRepository,
    private readonly events: DomainEvents,
    private readonly runs: SyncRunService,
    @InjectRepository(CveEntity) private readonly cveRepo: Repository<CveEntity>,
    @InjectRepository(CpeEntity) private readonly cpeRepo: Repository<CpeEntity>,
    @InjectRepository(ReferenceEntity) private readonly refRepo: Repository<ReferenceEntity>,
    private readonly dataSource: DataSource,
  ) {}

  isRunning(): Promise<boolean> {
    return this.runs.isActive(SyncSource.NVD);
  }

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async scheduledSync(): Promise<void> {
    try {
      await this.runIncremental();
    } catch (error) {
      this.logger.error(`Scheduled NVD sync failed: ${this.errorMessage(error)}`);
    }
  }

  async runIncremental(): Promise<{ processed: number }> {
    const now = new Date();
    const previous = await this.syncState.get(SyncStateKeys.lastSyncEnd);
    const previousRun = previous ? null : await this.runs.latestSuccessful(SyncSource.NVD);
    const runEnd = previousRun?.meta?.to;
    const checkpoint = previous ?? (
      typeof runEnd === 'string' ? runEnd : previousRun?.finishedAt?.toISOString()
    );
    const parsedCheckpoint = checkpoint ? parseSyncStateDate(checkpoint) : null;
    const hasCheckpoint = parsedCheckpoint !== null;
    const from = hasCheckpoint
      ? new Date(Math.min(parsedCheckpoint.getTime(), now.getTime()))
      : new Date(now.getTime() - FIRST_RUN_LOOKBACK_DAYS * DAY_MS);

    if (!hasCheckpoint) {
      this.logger.warn(
        `No sync state found: syncing the last ${FIRST_RUN_LOOKBACK_DAYS} days only. ` +
          'Use POST /api/sync/backfill for full history.',
      );
    }

    const run = await this.runs.begin({
      source: SyncSource.NVD,
      kind: SyncRunKind.INCREMENTAL,
      meta: {
        from: from.toISOString(),
        to: now.toISOString(),
        resumeFrom: hasCheckpoint ? checkpoint : null,
      },
    });

    try {
      const processed = await this.syncRange('lastMod', from, now, run.id);
      const announced = processed > 0 ? ({ processed, source: 'nvd' } as const) : null;

      // Move the high-water mark and announce the change in the same transaction.
      //
      // NVD pages the API from inside `syncRange`, so a transaction cannot span the
      // corpus write itself — holding one open across network calls is exactly what the
      // outbox design exists to avoid. What actually makes an announcement unrecoverable
      // is advancing `lastSyncEnd`: once the marker moves past a window nothing will ever
      // re-read it, so an event still unwritten at that point is lost for good. Binding
      // the insert to the marker's transaction closes that window from both sides. Crash
      // before it and the marker is still behind, so the next sync re-reads the range and
      // publishes again; crash after it and the row is already committed.
      await this.dataSource.transaction(async (manager) => {
        // Persist only through the bound we actually fetched. A long run must not skip
        // updates that arrive after `now` while its pages are being ingested.
        await this.syncState.set(SyncStateKeys.lastSyncEnd, now.toISOString(), manager);
        if (announced) {
          await this.events.emitDurable(CORPUS_CHANGED, announced, manager);
        }
      });

      await this.runs.succeed(run.id, { processed });

      if (announced) {
        await this.events.emit(CORPUS_CHANGED, announced);
      }
      return { processed };
    } catch (error) {
      await this.runs.fail(run.id, error);
      throw error;
    }
  }

  async runBackfill(from?: Date, to?: Date): Promise<{ processed: number }> {
    const end = to ?? new Date();
    const cursorValue = await this.syncState.get(SyncStateKeys.backfillCursor);
    const cursor = cursorValue ? parseSyncStateDate(cursorValue) : null;
    const start = from ?? cursor;
    if (!start) {
      throw new BadRequestException(
        'backfill "from" is required (or a previous failed backfill cursor must exist)',
      );
    }
    if (start.getTime() >= end.getTime()) {
      throw new BadRequestException('backfill "from" must be before "to"');
    }
    if (!from && cursorValue) {
      this.logger.log(`Resuming backfill from ${formatDate(start)}`);
    }

    const run = await this.runs.begin({
      source: SyncSource.NVD,
      kind: SyncRunKind.BACKFILL,
      meta: { from: start.toISOString(), to: end.toISOString(), resumed: Boolean(cursorValue) && !from },
    });

    try {
      const processed = await this.syncRange('pub', start, end, run.id);
      const announced = processed > 0 ? ({ processed, source: 'nvd' } as const) : null;

      // Same transaction the incremental path uses (see `runIncremental`): drop the
      // resume cursor, move the high-water mark, and announce the change together, so
      // the backfill can neither forget its progress nor publish an event it then loses.
      await this.dataSource.transaction(async (manager) => {
        await this.syncState.clear(SyncStateKeys.backfillCursor, manager);
        await this.syncState.set(SyncStateKeys.lastSyncEnd, end.toISOString(), manager);
        if (announced) {
          await this.events.emitDurable(CORPUS_CHANGED, announced, manager);
        }
      });

      await this.runs.succeed(run.id, { processed });

      if (announced) {
        await this.events.emit(CORPUS_CHANGED, announced);
      }
      return { processed };
    } catch (error) {
      await this.runs.fail(run.id, error);
      throw error;
    }
  }

  async getStatus(): Promise<SyncStatus> {
    const [running, state, lastRun] = await Promise.all([
      this.runs.isActive(SyncSource.NVD),
      this.syncState.getAll(),
      this.runs.latest(SyncSource.NVD),
    ]);
    return { running, state, lastRun: lastRun ? toRunView(lastRun) : null };
  }

  listRuns(limit?: number): Promise<RunView[]> {
    return this.runs.history(SyncSource.NVD, limit).then((rows) => rows.map(toRunView));
  }

  private async syncRange(
    kind: 'lastMod' | 'pub',
    from: Date,
    to: Date,
    runId: number,
  ): Promise<number> {
    let processed = 0;
    for (const [winFrom, winTo] of splitWindows(from, to, WINDOW_DAYS)) {
      if (kind === 'pub') {
        await this.syncState.set(SyncStateKeys.backfillCursor, winFrom.toISOString());
      }
      const count = await this.syncWindow(kind, winFrom, winTo);
      processed += count;
      this.logger.log(
        `NVD ${kind} window ${formatDate(winFrom)}..${formatDate(winTo)}: ${count} CVEs (total ${processed})`,
      );
      // A backfill spans many windows and each can take minutes, so the run has to
      // look alive between them. Without this the stale-reaper would kill a healthy
      // multi-hour backfill and let a second one start on top of it.
      await this.runs.heartbeat(runId);
    }
    return processed;
  }

  private async syncWindow(kind: 'lastMod' | 'pub', from: Date, to: Date): Promise<number> {
    const query: NvdQuery = {
      resultsPerPage: this.config.get<number>('nvd.resultsPerPage') ?? 2000,
    };
    if (kind === 'lastMod') {
      query.lastModStartDate = formatDate(from);
      query.lastModEndDate = formatDate(to);
    } else {
      query.pubStartDate = formatDate(from);
      query.pubEndDate = formatDate(to);
    }

    let startIndex = 0;
    let processed = 0;
    for (;;) {
      const page = await this.client.fetchPage({ ...query, startIndex });
      const items = page.vulnerabilities ?? [];
      await this.processPage(items.map((item) => item.cve));
      processed += items.length;
      this.logger.log(`NVD ${kind} page ${startIndex}: ${processed}/${page.totalResults}`);

      const next = startIndex + page.resultsPerPage;
      if (next >= page.totalResults || items.length === 0) {
        break;
      }
      startIndex = next;
    }
    return processed;
  }

  private async processPage(cves: NvdCve[]): Promise<void> {
    if (cves.length === 0) {
      return;
    }
    const mapped = cves.map((cve) => ({ cve, data: mapNvdCve(cve) }));
    await this.dataSource.transaction(async (manager) => {
      const cveRepo = manager.withRepository(this.cveRepo);
      const cpeRepo = manager.withRepository(this.cpeRepo);
      const refRepo = manager.withRepository(this.refRepo);
      const existing = await cveRepo.find({
        where: { cveId: In(mapped.map((entry) => entry.cve.id)) },
      });
      const byId = new Map(existing.map((row) => [row.cveId, row]));

      const toInsert: DeepPartial<CveEntity>[] = [];
      const toUpdate: CveEntity[] = [];
      let createdRows: CveEntity[] = [];
      const pendingNew: PendingNew[] = [];
      const children: PendingChildren[] = [];

      for (const { cve, data } of mapped) {
        const current = byId.get(cve.id) ?? null;
        if (this.isUnchanged(current, data)) {
          continue;
        }
        const { cpes, references, ...fields } = data;
        if (current) {
          cveRepo.merge(current, fields);
          addSource(current, 'nvd');
          toUpdate.push(current);
          children.push({ id: current.id, cpes, refs: references });
        } else {
          toInsert.push({ cveId: cve.id, ...fields, sources: ['nvd'] });
          pendingNew.push({ cveId: cve.id, cpes, refs: references });
        }
      }

      if (toInsert.length > 0) {
        await this.chunkInsert(cveRepo, toInsert);
      }
      if (toUpdate.length > 0) {
        await cveRepo.save(toUpdate);
      }

      if (pendingNew.length > 0) {
        createdRows = await cveRepo.find({
          where: { cveId: In(pendingNew.map((entry) => entry.cveId)) },
        });
        const freshById = new Map(createdRows.map((row) => [row.cveId, row.id]));
        for (const entry of pendingNew) {
          const id = freshById.get(entry.cveId);
          if (id === undefined) {
            throw new Error(`Failed to resolve database id for ${entry.cveId}`);
          }
          children.push({ id, cpes: entry.cpes, refs: entry.refs });
        }
      }

      if (children.length > 0) {
        const ids = children.map((entry) => entry.id);
        await cpeRepo.createQueryBuilder().delete().where('cve_id IN (:...ids)', { ids }).execute();
        await refRepo.createQueryBuilder().delete().where('cve_id IN (:...ids)', { ids }).execute();

        // The delete above makes this replace-semantics, and the mapper already
        // dedupes within each CVE. `orIgnore` is the third line of defense: if a
        // concurrent writer inserts the same tuple first, the unique index on
        // (cve_id, dedup_key) turns that into a no-op instead of a duplicate.
        const cpeRows = children.flatMap((entry) =>
          entry.cpes.map((cpe) => ({
            cveId: entry.id,
            ...cpe,
            dedupKey: cpeIdentity(cpe),
          })),
        );
        const refRows = children.flatMap((entry) =>
          entry.refs.map((ref) => ({
            cveId: entry.id,
            ...ref,
            dedupKey: referenceIdentity(ref),
          })),
        );
        await this.chunkInsert(cpeRepo, cpeRows, true);
        await this.chunkInsert(refRepo, refRows, true);
      }

      // The mapper rows carry the exact affected-product entries being written,
      // so the event payload can summarize them without re-reading relations.
      const cpeRanges = new Map<number, CpeVersionRange[]>();
      for (const entry of children) {
        cpeRanges.set(entry.id, entry.cpes);
      }

      for (const row of createdRows) {
        await this.events.emitDurable(
          VULNERABILITY_CREATED,
          toVulnerabilityEvent(row, 'nvd', cpeRanges.get(row.id)),
          manager,
        );
      }
      for (const row of toUpdate) {
        await this.events.emitDurable(
          VULNERABILITY_UPDATED,
          toVulnerabilityEvent(row, 'nvd', cpeRanges.get(row.id)),
          manager,
        );
      }
    });
  }

  private isUnchanged(existing: CveEntity | null, mapped: MappedCve): boolean {
    if (!existing || !mapped.modified || !existing.modified) {
      return false;
    }
    return existing.modified.getTime() >= mapped.modified.getTime();
  }

  /**
   * `orIgnore` suppresses unique-violation races on the dedup_key indexes
   * instead of aborting the whole ingest batch.
   */
  private async chunkInsert<T extends object>(
    repo: Repository<T>,
    rows: T[],
    orIgnore = false,
  ): Promise<void> {
    for (let i = 0; i < rows.length; i += INSERT_CHUNK) {
      const chunk = rows.slice(i, i + INSERT_CHUNK);
      // `orIgnore` suppresses unique-violation races on the dedup_key indexes
      // instead of aborting the whole ingest batch.
      if (orIgnore) {
        await repo
          .createQueryBuilder()
          .insert()
          .into(repo.metadata.tableName)
          .values(chunk as object[])
          .orIgnore()
          .execute();
      } else {
        await repo.insert(chunk);
      }
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

/** Record that `source` contributed to this CVE, without disturbing other fields. */
function addSource(cve: CveEntity, source: string): void {
  const sources = cve.sources ?? [];
  if (!sources.includes(source)) {
    cve.sources = [...sources, source];
  }
}

function splitWindows(from: Date, to: Date, chunkDays: number): [Date, Date][] {
  const windows: [Date, Date][] = [];
  const end = to.getTime();
  let cursor = from.getTime();
  while (cursor < end) {
    const winEnd = Math.min(cursor + chunkDays * DAY_MS, end);
    windows.push([new Date(cursor), new Date(winEnd)]);
    cursor = winEnd + 1;
  }
  return windows;
}

function formatDate(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, '.000');
}

function parseSyncStateDate(value: string): Date | null {
  // Older state rows used NVD's timezone-less query format. Treat those values as UTC,
  // not as the server's local timezone, while accepting new ISO timestamps as-is.
  const hasTimezone = /(?:Z|[+-]\d{2}(?::?\d{2})?)$/i.test(value);
  const date = new Date(hasTimezone ? value : `${value}Z`);
  return Number.isFinite(date.getTime()) ? date : null;
}
