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
import { RedHatClient, RedHatCve } from './redhat.client';

export interface RedHatStatus {
  running: boolean;
  lastRun: RunView | null;
}

/** Red Hat severity words map onto the platform's four-level scale. */
const SEVERITY_MAP: Record<string, string> = {
  low: 'LOW',
  moderate: 'MEDIUM',
  important: 'HIGH',
  critical: 'CRITICAL',
};

function mapSeverity(value?: string | null): string | null {
  if (!value) return null;
  return SEVERITY_MAP[value.trim().toLowerCase()] ?? null;
}

function parseYear(cveId: string): number {
  const match = /^CVE-(\d{4})-/.exec(cveId);
  return match ? Number(match[1]) : 0;
}

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

function parseScore(value?: string | null): number | null {
  if (!value) return null;
  const score = Number(value);
  return Number.isFinite(score) ? score : null;
}

@Injectable()
export class RedHatService {
  private readonly logger = new Logger(RedHatService.name);

  constructor(
    private readonly client: RedHatClient,
    private readonly events: DomainEvents,
    private readonly runs: SyncRunService,
    @InjectRepository(CveEntity) private readonly cveRepo: Repository<CveEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async getStatus(): Promise<RedHatStatus> {
    const [running, lastRun] = await Promise.all([
      this.runs.isActive(SyncSource.REDHAT),
      this.runs.latest(SyncSource.REDHAT),
    ]);
    return { running, lastRun: lastRun ? toRunView(lastRun) : null };
  }

  isRunning(): Promise<boolean> {
    return this.runs.isActive(SyncSource.REDHAT);
  }

  listRuns(limit?: number): Promise<RunView[]> {
    return this.runs.history(SyncSource.REDHAT, limit).then((rows) => rows.map(toRunView));
  }

  @Cron(CronExpression.EVERY_DAY_AT_4AM)
  async scheduledSync(): Promise<void> {
    await this.runs.reapStale(SyncSource.REDHAT);
    if (await this.isRunning()) {
      this.logger.warn('Scheduled Red Hat update skipped: previous run is still active');
      return;
    }
    try {
      await this.run();
    } catch (error) {
      this.logger.error(`Scheduled Red Hat update failed: ${this.errorMessage(error)}`);
    }
  }

  async run(from?: string, to?: string): Promise<{ fetched: number; added: number; updated: number }> {
    const now = new Date();
    const explicitRange = Boolean(from || to);
    let after = from ?? formatDate(now);
    if (!explicitRange) {
      // Resume from the previous successful window so a missed day is re-read.
      const previousRun = await this.runs.latestSuccessful(SyncSource.REDHAT);
      const previousEnd = previousRun?.meta?.before;
      if (typeof previousEnd === 'string' && previousEnd) after = previousEnd;
    }
    const before = to ?? formatDate(now);

    const run = await this.runs.begin({
      source: SyncSource.REDHAT,
      kind: SyncRunKind.DAILY,
      meta: { after, before, explicitRange },
    });

    try {
      const results = await this.client.fetchRange(after, before);
      const { written, announced } = await this.dataSource.transaction(async (manager) => {
        const written = await this.upsert(results, manager);
        for (const row of written.createdRows) {
          await this.events.emitDurable(
            VULNERABILITY_CREATED,
            toVulnerabilityEvent(row, 'redhat'),
            manager,
          );
        }
        for (const row of written.updatedRows) {
          await this.events.emitDurable(
            VULNERABILITY_UPDATED,
            toVulnerabilityEvent(row, 'redhat'),
            manager,
          );
        }
        const announced =
          written.added > 0 ? ({ processed: written.added, source: 'redhat' } as const) : null;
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
        `redhat update: fetched ${results.length}, added ${written.added}, updated ${written.updated}`,
      );

      if (announced) {
        await this.events.emit(CORPUS_CHANGED, announced);
      }
      return { fetched: results.length, added: written.added, updated: written.updated };
    } catch (error) {
      await this.runs.fail(run.id, error);
      this.logger.error(`redhat update failed: ${this.errorMessage(error)}`);
      throw error;
    }
  }

  private async upsert(
    results: RedHatCve[],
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
    const deduped = [...new Map(results.map((r) => [r.CVE, r])).values()];
    const ids = deduped.map((r) => r.CVE);
    const existing = await repo.find({ where: { cveId: In(ids) } });
    const byId = new Map(existing.map((row) => [row.cveId, row]));

    const toInsert: Partial<CveEntity>[] = [];
    const toUpdate: CveEntity[] = [];
    let createdRows: CveEntity[] = [];
    let added = 0;
    let updated = 0;

    for (const item of deduped) {
      const description = item.bugzilla_description?.trim() || null;
      const severity = mapSeverity(item.severity);
      const cvssScore = parseScore(item.cvss3_score) ?? parseScore(item.cvss_score);
      const vector = item.cvss3_scoring_vector ?? item.cvss_scoring_vector ?? null;
      const cwe = item.CWE?.trim() || null;
      const published = parseDate(item.public_date);

      const current = byId.get(item.CVE);
      if (!current) {
        toInsert.push({
          cveId: item.CVE,
          year: parseYear(item.CVE),
          description,
          cvssScore,
          severity,
          vector,
          cwe,
          published,
          modified: published,
          sources: ['redhat'],
        });
        added += 1;
        continue;
      }

      let changed = false;
      if (!current.description && description) { current.description = description; changed = true; }
      if (current.cvssScore == null && cvssScore != null) { current.cvssScore = cvssScore; changed = true; }
      if (!current.severity && severity) { current.severity = severity; changed = true; }
      if (!current.vector && vector) { current.vector = vector; changed = true; }
      if (!current.cwe && cwe) { current.cwe = cwe; changed = true; }
      if (!current.published && published) { current.published = published; changed = true; }
      const sources = current.sources ?? [];
      if (!sources.includes('redhat')) {
        current.sources = [...sources, 'redhat'];
        changed = true;
      }
      if (changed) {
        toUpdate.push(current);
        updated += 1;
      }
    }

    if (toInsert.length > 0) {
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

function formatDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
