import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { CveEntity } from '../../core/entities/cve.entity';
import { SyncRunKind, SyncSource } from '../../core/entities/sync-run.entity';
import { CORPUS_CHANGED, DomainEvents } from '../../core/events/domain-events';
import {
  VULNERABILITY_CREATED,
  VULNERABILITY_UPDATED,
  toVulnerabilityEvent,
} from '../../core/events/resource-events';
import { RunView, SyncRunService, toRunView } from '../../core/sync/sync-run.service';
import { CveFeedClient, CveFeedResult } from './cvefeed.client';

export interface CveFeedStatus {
  running: boolean;
  lastRun: RunView | null;
}

function cleanDescription(value?: string): string | null {
  if (!value) return null;
  const cleaned = value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > 0 ? cleaned : null;
}

function normalizeSeverity(value?: string): string | null {
  if (!value || value === 'NA') return null;
  const upper = value.toUpperCase();
  return ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(upper) ? upper : null;
}

function parseYear(cveId: string): number {
  const match = /^CVE-(\d{4})-/.exec(cveId);
  return match ? Number(match[1]) : 0;
}

function parseFeedDate(value: string): Date | null {
  const local = /^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}):(\d{2}))?$/.exec(value);
  const date = local
    ? new Date(
      Number(local[1]),
      Number(local[2]) - 1,
      Number(local[3]),
      Number(local[4] ?? 0),
      Number(local[5] ?? 0),
      Number(local[6] ?? 0),
    )
    : new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

@Injectable()
export class CveFeedService {
  private readonly logger = new Logger(CveFeedService.name);

  constructor(
    private readonly client: CveFeedClient,
    private readonly events: DomainEvents,
    private readonly runs: SyncRunService,
    @InjectRepository(CveEntity) private readonly cveRepo: Repository<CveEntity>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Status comes from the ledger, not from process memory.
   *
   * The previous implementation kept `lastStatus: 'never'` and `lastRunAt: null` in
   * a field, so every restart reported that this source had never run — even with a
   * fully populated CVE table and hundreds of successful runs behind it. The GUI
   * renders this object, so that was user-visible.
   */
  async getStatus(): Promise<CveFeedStatus> {
    const [running, lastRun] = await Promise.all([
      this.runs.isActive(SyncSource.CVEFEED),
      this.runs.latest(SyncSource.CVEFEED),
    ]);
    return { running, lastRun: lastRun ? toRunView(lastRun) : null };
  }

  isRunning(): Promise<boolean> {
    return this.runs.isActive(SyncSource.CVEFEED);
  }

  listRuns(limit?: number): Promise<RunView[]> {
    return this.runs.history(SyncSource.CVEFEED, limit).then((rows) => rows.map(toRunView));
  }

  @Cron(CronExpression.EVERY_30_MINUTES)
  async scheduledFeedSync(): Promise<void> {
    await this.runs.reapStale(SyncSource.CVEFEED);
    if (await this.isRunning()) {
      this.logger.warn('Scheduled cvefeed update skipped: previous run is still active');
      return;
    }
    try {
      await this.run();
    } catch (error) {
      this.logger.error(`Scheduled cvefeed update failed: ${this.errorMessage(error)}`);
    }
  }

  async run(from?: string, to?: string): Promise<{ fetched: number; added: number; updated: number }> {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const explicitRange = Boolean(from || to);
    let after = from ?? formatLocal(startOfToday);
    if (!explicitRange) {
      const previousRun = await this.runs.latestSuccessful(SyncSource.CVEFEED);
      const previousEnd = previousRun?.meta?.before;
      const checkpoint = typeof previousEnd === 'string'
        ? previousEnd
        : previousRun?.finishedAt
          ? formatLocal(previousRun.finishedAt)
          : null;
      const checkpointDate = checkpoint ? parseFeedDate(checkpoint) : null;
      if (checkpointDate && checkpoint) {
        // Older runs used end-of-day as their upper bound. Clamp a future checkpoint
        // to now so that upgrading cannot pause catch-up until midnight.
        after = checkpointDate.getTime() > now.getTime() ? formatLocal(now) : checkpoint;
      }
    }
    const before = to ?? formatLocal(now);

    const run = await this.runs.begin({
      source: SyncSource.CVEFEED,
      kind: SyncRunKind.DAILY,
      meta: { after, before, explicitRange },
    });

    try {
      const results = await this.client.fetchRange(after, before, () => this.runs.heartbeat(run.id));

      // cvefeed writes the same corpus as NVD, so it publishes the same event.
      // Without this, new CVEs from this source would not re-match assets.
      //
      // The write and the announcement share one transaction on purpose: fetching has
      // already finished by this point, so nothing slow is held inside it, and a crash
      // between committing CVEs and recording the intent to announce them can no longer
      // leave the corpus moved with no integration ever hearing about it.
      const { written, announced } = await this.dataSource.transaction(async (manager) => {
        const written = await this.upsert(results, manager);
        for (const row of written.createdRows) {
          await this.events.emitDurable(
            VULNERABILITY_CREATED,
            toVulnerabilityEvent(row, 'cvefeed'),
            manager,
          );
        }
        for (const row of written.updatedRows) {
          await this.events.emitDurable(
            VULNERABILITY_UPDATED,
            toVulnerabilityEvent(row, 'cvefeed'),
            manager,
          );
        }
        const announced =
          written.added > 0 ? ({ processed: written.added, source: 'cvefeed' } as const) : null;
        if (announced) {
          await this.events.emitDurable(CORPUS_CHANGED, announced, manager);
        }
        return { written, announced };
      });

      await this.runs.succeed(run.id, {
        processed: results.length,
        added: written.added,
        updated: written.updated,
      });

      this.logger.log(
        `cvefeed update: fetched ${results.length}, added ${written.added}, updated ${written.updated}`,
      );

      if (announced) {
        await this.events.emit(CORPUS_CHANGED, announced);
      }
      return { fetched: results.length, added: written.added, updated: written.updated };
    } catch (error) {
      await this.runs.fail(run.id, error);
      this.logger.error(`cvefeed update failed: ${this.errorMessage(error)}`);
      throw error;
    }
  }

  /**
   * Diff and write one fetch.
   *
   * `manager` is the ingest transaction when there is one, so these inserts and
   * updates commit with the outbox row recorded beside them rather than on a
   * connection of their own.
   */
  private async upsert(
    results: CveFeedResult[],
    manager?: EntityManager,
  ): Promise<{
    added: number;
    updated: number;
    createdRows: CveEntity[];
    updatedRows: CveEntity[];
  }> {
    if (results.length === 0) {
      return { added: 0, updated: 0, createdRows: [], updatedRows: [] };
    }
    const repo = manager ? manager.getRepository(CveEntity) : this.cveRepo;
    // The API pages over a live dataset, so the same CVE can appear on two pages
    // as the offset shifts. Dedupe the input before diffing, or a repeated id lands
    // in `toInsert` twice and aborts the batch on the unique index.
    const deduped = [...new Map(results.map((r) => [r.id, r])).values()];
    const ids = deduped.map((r) => r.id);
    const existing = await repo.find({ where: { cveId: In(ids) } });
    const byId = new Map(existing.map((row) => [row.cveId, row]));

    const toInsert: Partial<CveEntity>[] = [];
    const toUpdate: CveEntity[] = [];
    let createdRows: CveEntity[] = [];
    let added = 0;
    let updated = 0;

    for (const result of deduped) {
      const description = cleanDescription(result.description);
      const severity = normalizeSeverity(result.severity);
      const score = typeof result.cvss_score === 'number' ? result.cvss_score : null;
      const published = result.published ? new Date(result.published) : null;
      const modified = result.last_modified ? new Date(result.last_modified) : null;

      const current = byId.get(result.id);
      if (!current) {
        toInsert.push({
          cveId: result.id,
          year: parseYear(result.id),
          description,
          cvssScore: score,
          severity,
          vector: null,
          cwe: null,
          published,
          modified,
          sources: ['cvefeed'],
        });
        added += 1;
        continue;
      }

      let changed = false;
      if (!current.description && description) {
        current.description = description;
        changed = true;
      }
      if (current.cvssScore == null && score != null) {
        current.cvssScore = score;
        changed = true;
      }
      if (!current.severity && severity) {
        current.severity = severity;
        changed = true;
      }
      if (!current.published && published) {
        current.published = published;
        changed = true;
      }
      if (!current.modified && modified) {
        current.modified = modified;
        changed = true;
      }
      const sources = current.sources ?? [];
      if (!sources.includes('cvefeed')) {
        current.sources = [...sources, 'cvefeed'];
        changed = true;
      }
      if (changed) {
        toUpdate.push(current);
        updated += 1;
      }
    }

    if (toInsert.length > 0) {
      // `orIgnore` is the second line of defense after input dedup: a concurrent
      // writer (the NVD sync shares this table) inserting the same cveId first
      // turns into a no-op instead of a unique-violation.
      const inserted = await repo
        .createQueryBuilder()
        .insert()
        .into(repo.metadata.tableName)
        .values(toInsert as object[])
        .orIgnore()
        .returning('id')
        .updateEntity(false)
        .execute();
      const insertedIds = (inserted.raw as { id: number }[]).map((row) => row.id);
      if (insertedIds.length > 0) {
        createdRows = await repo.find({ where: { id: In(insertedIds) } });
      }
    }
    if (toUpdate.length > 0) {
      await repo.save(toUpdate);
    }
    return { added, updated, createdRows, updatedRows: toUpdate };
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

function formatLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
