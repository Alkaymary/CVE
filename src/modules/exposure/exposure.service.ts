import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { In, Repository } from 'typeorm';
import { PaginatedResult } from '../../common/paginated-result';
import { versionMatches } from '../../common/version.util';
import { AssetEntity, AssetStatus } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { QueryFindingsDto } from './dto/query-findings.dto';
import {
  exposureBand,
  exposureScore,
  FindingRisk,
  findingRisk,
  meanExposureScore,
  normalizeCriticality,
  RiskBand,
  SeverityBand,
} from './risk';

const ACTIVE_STATUSES: VulnStatus[] = [VulnStatus.OPEN, VulnStatus.TRIAGED];
const TREND_DAYS = 14;
const MS_PER_DAY = 86_400_000;

export interface ExposureFindingRow {
  id: number;
  cveId: string;
  severity: SeverityBand;
  cvssScore: number | null;
  cwe: string | null;
  published: Date | null;
  status: string;
  confirmed: boolean;
  assetId: number;
  assetName: string;
  assetUrl: string | null;
  criticality: string;
  serviceId: number | null;
  taskId: number | null;
  weight: number;
  priority: number;
  band: RiskBand;
}

export interface ExposureSummary {
  /** 0-1000, mean of the confirmed-only per-asset scores (ADR-0020). */
  exposureScore: number;
  band: RiskBand;
  /** Mean confirmed risk weight per asset that has at least one confirmed finding. */
  exposurePerAsset: number;
  findings: {
    total: number;
    confirmed: number;
    possible: number;
    bySeverity: Record<SeverityBand, number>;
    byStatus: Record<string, number>;
  };
  assets: {
    total: number;
    atRisk: number;
    byCriticality: Record<string, number>;
  };
  newThisWeek: number;
  confirmedRate: number;
  /** Open findings per asset, by severity, for the per-asset findings table. */
  assetSeverity: Array<{
    assetId: number;
    name: string;
    url: string | null;
    critical: number;
    high: number;
    medium: number;
    low: number;
    total: number;
    /** Version-confirmed findings on the asset; `total - confirmed` is possible. */
    confirmed: number;
    /**
     * The confirmed findings split by severity. The totals above count every open
     * finding; this breakdown counts only those whose version was proven, which is
     * what the asset map prints (ADR-0020).
     */
    confirmedBySeverity: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
  }>;
  topAssets: Array<{
    assetId: number;
    name: string;
    criticality: string;
    score: number;
    band: RiskBand;
    /** Confirmed findings on the asset: the same rows the score is built from. */
    findings: number;
  }>;
  topVulnerabilities: Array<{
    cveId: string;
    severity: SeverityBand;
    cvssScore: number | null;
    findings: number;
    priority: number;
  }>;
  trend: Array<{ date: string; findings: number; critical: number }>;
}

interface Snapshot {
  now: Date;
  assets: AssetEntity[];
  rows: ExposureFindingRow[];
}

@Injectable()
export class ExposureService {
  private readonly logger = new Logger(ExposureService.name);

  constructor(
    @InjectTenantRepository(AssetEntity) private readonly assetRepo: Repository<AssetEntity>,
    @InjectTenantRepository(AssetVulnEntity) private readonly findingRepo: Repository<AssetVulnEntity>,
    @InjectTenantRepository(AssetTechEntity) private readonly techRepo: Repository<AssetTechEntity>,
    @InjectRepository(CpeEntity) private readonly cpeRepo: Repository<CpeEntity>,
  ) {}

  /**
   * Critical finding counts per asset, counted in SQL.
   *
   * The project rail needs one number per project. Going through `summary` per
   * project loaded every finding row and its CVE only to count them, which cost
   * roughly 300ms per project. This keeps the same filter set (active findings,
   * critical severity, active assets) and returns just the counts.
   */
  async criticalCountsByAsset(
    assetIds: number[],
    workspaceId?: number | null,
  ): Promise<Map<number, number>> {
    const unique = [...new Set(assetIds)].filter((id) => Number.isInteger(id));
    if (!unique.length) return new Map();
    const query = this.findingRepo
      .createQueryBuilder('finding')
      .innerJoin('finding.cve', 'cve')
      .innerJoin(AssetEntity, 'asset', 'asset.id = finding.asset_id')
      .select('finding.asset_id', 'assetId')
      .addSelect('COUNT(*)', 'count')
      .where('finding.asset_id IN (:...assetIds)', { assetIds: unique })
      .andWhere('finding.status IN (:...statuses)', { statuses: ACTIVE_STATUSES })
      .andWhere('cve.severity = :severity', { severity: 'CRITICAL' })
      .andWhere('asset.status = :active', { active: AssetStatus.ACTIVE });
    if (workspaceId != null) {
      query.andWhere('asset.workspace_id = :workspaceId', { workspaceId });
    }
    const rows = await query
      .groupBy('finding.asset_id')
      .getRawMany<{ assetId: number; count: string }>();
    return new Map(rows.map((row) => [Number(row.assetId), Number(row.count)]));
  }

  async summary(allowedAssetIds?: number[] | null, workspaceId?: number | null): Promise<ExposureSummary> {
    return this.buildSummary(await this.loadSnapshot(allowedAssetIds, workspaceId));
  }

  /**
   * Summary and one page of findings from a single snapshot.
   *
   * The project exposure tab needs both; calling `summary` and `findings`
   * separately loaded and confirmed the same rows twice.
   */
  async summaryAndFindings(
    query: QueryFindingsDto,
    allowedAssetIds?: number[] | null,
    workspaceId?: number | null,
  ): Promise<{ summary: ExposureSummary; findings: PaginatedResult<ExposureFindingRow> }> {
    const snapshot = await this.loadSnapshot(allowedAssetIds, workspaceId);
    return { summary: this.buildSummary(snapshot), findings: this.buildFindingsPage(snapshot, query) };
  }

  private buildSummary(snapshot: Snapshot): ExposureSummary {
    const { rows, assets, now } = snapshot;

    const bySeverity: Record<SeverityBand, number> = { critical: 0, high: 0, medium: 0, low: 0, none: 0 };
    const byStatus: Record<string, number> = { open: 0, triaged: 0, mitigated: 0, closed: 0 };
    const severityByAsset = new Map<number, Record<'critical' | 'high' | 'medium' | 'low', number>>();
    const confirmedByAsset = new Map<number, number>();
    // Confirmed findings split by severity, for the asset map's C/H/M/L counts.
    const confirmedSeverityByAsset = new Map<number, Record<'critical' | 'high' | 'medium' | 'low', number>>();
    const assetCounts = new Map<number, number>();
    const confirmedWeights = new Map<number, number[]>();
    const vulnAggregates = new Map<string, { severity: SeverityBand; cvssScore: number | null; count: number; priority: number }>();

    let confirmed = 0;
    let newThisWeek = 0;

    for (const row of rows) {
      bySeverity[row.severity] += 1;
      byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;

      // Only a version-confirmed match is proven exposure. A possible match is a
      // lead: it stays visible in every count on this page, but it must not push
      // the headline score up. Hundreds of unverified leads once painted a host
      // with nothing confirmed as "drowning" (ADR-0020).
      if (row.confirmed) {
        confirmed += 1;
        confirmedByAsset.set(row.assetId, (confirmedByAsset.get(row.assetId) ?? 0) + 1);
        const weights = confirmedWeights.get(row.assetId) ?? [];
        weights.push(row.weight);
        confirmedWeights.set(row.assetId, weights);
        if (row.severity !== 'none') {
          const bucket = confirmedSeverityByAsset.get(row.assetId)
            ?? { critical: 0, high: 0, medium: 0, low: 0 };
          bucket[row.severity] += 1;
          confirmedSeverityByAsset.set(row.assetId, bucket);
        }
      }

      if (row.severity !== 'none') {
        const bucket = severityByAsset.get(row.assetId)
          ?? { critical: 0, high: 0, medium: 0, low: 0 };
        bucket[row.severity] += 1;
        severityByAsset.set(row.assetId, bucket);
      }

      assetCounts.set(row.assetId, (assetCounts.get(row.assetId) ?? 0) + 1);

      const aggregate = vulnAggregates.get(row.cveId) ?? {
        severity: row.severity,
        cvssScore: row.cvssScore,
        count: 0,
        priority: 0,
      };
      aggregate.count += 1;
      aggregate.priority = Math.max(aggregate.priority, row.priority);
      vulnAggregates.set(row.cveId, aggregate);

      if (row.published && now.getTime() - new Date(row.published).getTime() <= 7 * MS_PER_DAY) {
        newThisWeek += 1;
      }
    }

    const confirmedScores = [...confirmedWeights.values()].map((weights) => exposureScore(weights));
    const score = meanExposureScore(confirmedScores);
    const confirmedWeight = [...confirmedWeights.values()]
      .reduce((sum, weights) => sum + weights.reduce((inner, value) => inner + value, 0), 0);
    const exposurePerAsset = confirmedWeights.size > 0
      ? Number((confirmedWeight / confirmedWeights.size).toFixed(2))
      : 0;

    const topAssets = assets
      .map((asset) => {
        const weights = confirmedWeights.get(asset.id) ?? [];
        const assetScore = exposureScore(weights);
        return {
          assetId: asset.id,
          name: asset.name,
          criticality: asset.criticality ?? 'medium',
          score: assetScore,
          band: exposureBand(assetScore),
          findings: weights.length,
        };
      })
      .filter((entry) => entry.findings > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    const topVulnerabilities = [...vulnAggregates.entries()]
      .map(([cveId, value]) => ({
        cveId,
        severity: value.severity,
        cvssScore: value.cvssScore,
        findings: value.count,
        priority: value.priority,
      }))
      .sort((a, b) => b.priority - a.priority || b.findings - a.findings)
      .slice(0, 8);

    const byCriticality: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const asset of assets) {
      const key = normalizeCriticality(asset.criticality);
      byCriticality[key] += 1;
    }

    return {
      exposureScore: score,
      band: exposureBand(score),
      exposurePerAsset,
      findings: {
        total: rows.length,
        confirmed,
        possible: rows.length - confirmed,
        bySeverity,
        byStatus,
      },
      assets: {
        total: assets.length,
        atRisk: assetCounts.size,
        byCriticality,
      },
      newThisWeek,
      confirmedRate: rows.length ? Math.round((confirmed / rows.length) * 100) : 0,
      assetSeverity: assets.map((asset) => {
        const bucket = severityByAsset.get(asset.id) ?? { critical: 0, high: 0, medium: 0, low: 0 };
        return {
          assetId: asset.id,
          name: asset.name,
          url: asset.url ?? null,
          critical: bucket.critical,
          high: bucket.high,
          medium: bucket.medium,
          low: bucket.low,
          total: bucket.critical + bucket.high + bucket.medium + bucket.low,
          confirmed: confirmedByAsset.get(asset.id) ?? 0,
          confirmedBySeverity: confirmedSeverityByAsset.get(asset.id)
            ?? { critical: 0, high: 0, medium: 0, low: 0 },
        };
      }),
      topAssets,
      topVulnerabilities,
      trend: this.buildTrend(rows, now),
    };
  }

  async findings(
    query: QueryFindingsDto,
    allowedAssetIds?: number[] | null,
    workspaceId?: number | null,
  ): Promise<PaginatedResult<ExposureFindingRow>> {
    return this.buildFindingsPage(await this.loadSnapshot(allowedAssetIds, workspaceId), query);
  }

  private buildFindingsPage(
    snapshot: Snapshot,
    query: QueryFindingsDto,
  ): PaginatedResult<ExposureFindingRow> {
    let rows = snapshot.rows;

    if (query.status) {
      rows = rows.filter((row) => row.status === query.status);
    } else {
      rows = rows.filter((row) => ACTIVE_STATUSES.includes(row.status as VulnStatus));
    }

    if (query.severity) {
      const wanted = new Set(
        query.severity
          .split(',')
          .map((value) => value.trim().toLowerCase())
          .filter(Boolean),
      );
      rows = rows.filter((row) => wanted.has(row.severity));
    }

    if (query.band) {
      rows = rows.filter((row) => row.band === query.band);
    }

    if (query.criticality) {
      rows = rows.filter((row) => row.criticality === query.criticality);
    }

    if (query.confirmed !== undefined) {
      const wantConfirmed = query.confirmed === 'true';
      rows = rows.filter((row) => row.confirmed === wantConfirmed);
    }

    if (query.assetId) {
      rows = rows.filter((row) => row.assetId === query.assetId);
    }

    if (query.days) {
      const cutoff = snapshot.now.getTime() - query.days * MS_PER_DAY;
      rows = rows.filter((row) => row.published && new Date(row.published).getTime() >= cutoff);
    }

    if (query.q) {
      const needle = query.q.trim().toLowerCase();
      if (needle) {
        rows = rows.filter(
          (row) => row.cveId.toLowerCase().includes(needle) || row.assetName.toLowerCase().includes(needle),
        );
      }
    }

    const sort = query.sort ?? 'priority';
    const severityOrder: Record<SeverityBand, number> = { critical: 4, high: 3, medium: 2, low: 1, none: 0 };
    rows = [...rows].sort((a, b) => {
      switch (sort) {
        case 'severity':
          return severityOrder[b.severity] - severityOrder[a.severity] || b.priority - a.priority;
        case 'newest':
          return new Date(b.published ?? 0).getTime() - new Date(a.published ?? 0).getTime();
        case 'asset':
          return a.assetName.localeCompare(b.assetName) || b.priority - a.priority;
        case 'cve':
          return a.cveId.localeCompare(b.cveId);
        default:
          return b.priority - a.priority || b.weight - a.weight;
      }
    });

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 25;
    const start = (page - 1) * pageSize;

    return {
      items: rows.slice(start, start + pageSize),
      total: rows.length,
      page,
      pageSize,
    };
  }

  /**
   * One read of the exposure surface: assets, active findings, and the
   * version evidence needed to separate confirmed from unconfirmed exposure.
   *
   * Only ACTIVE assets are read. Suspended assets are absent from `assets`, and
   * the `!asset` guard below then drops their findings — so one filter keeps the
   * summary, the findings list, the top-exposed table and the trend consistent.
   */
  private async loadSnapshot(allowedAssetIds?: number[] | null, workspaceId?: number | null): Promise<Snapshot> {
    const now = new Date();
    const baseWhere = {
      status: AssetStatus.ACTIVE,
      ...(workspaceId != null ? { workspaceId } : {}),
    };
    const [assets, findings] = await Promise.all([
      this.assetRepo.find({
        where: allowedAssetIds
          ? { ...baseWhere, id: In(allowedAssetIds) }
          : baseWhere,
      }),
      this.findingRepo.find({
        // Scope the findings to the requested assets in SQL. Joining every
        // active finding in the department and dropping the rest in memory made
        // each summary cost proportionally to the whole corpus, which is what
        // made the project sidebar take about a second for two projects.
        where: {
          status: In(ACTIVE_STATUSES),
          ...(allowedAssetIds ? { assetId: In(allowedAssetIds) } : {}),
        },
        relations: { cve: true },
        select: {
          id: true,
          assetId: true,
          cveId: true,
          status: true,
          cve: {
            id: true,
            cveId: true,
            severity: true,
            cvssScore: true,
            published: true,
            cwe: true,
          },
        },
      }),
    ]);

    const confirmedByAsset = await this.confirmedCveIdsByAsset(assets);

    const assetById = new Map(assets.map((asset) => [asset.id, asset]));
    const rows: ExposureFindingRow[] = [];

    for (const finding of findings) {
      const asset = assetById.get(finding.assetId);
      if (!asset) continue;
      const cve = finding.cve;
      if (!cve) continue;

      const confirmed = confirmedByAsset.get(asset.id)?.has(finding.cveId) ?? false;
      const risk: FindingRisk = findingRisk(
        {
          severity: cve.severity,
          cvssScore: cve.cvssScore,
          published: cve.published,
          status: finding.status,
          confirmed,
          criticality: asset.criticality,
        },
        now,
      );

      rows.push({
        id: finding.id,
        cveId: cve.cveId,
        severity: risk.severity,
        cvssScore: cve.cvssScore,
        cwe: cve.cwe,
        published: cve.published,
        status: finding.status,
        confirmed,
        assetId: asset.id,
        assetName: asset.name,
        assetUrl: asset.url,
        criticality: asset.criticality ?? 'medium',
        serviceId: asset.serviceId,
        taskId: asset.taskId,
        weight: risk.weight,
        priority: risk.priority,
        band: risk.band,
      });
    }

    return { now, assets, rows };
  }

  /**
   * Which CVEs are proven exposed per asset: a matchable technology with a known
   * version whose vulnerable CPE range contains that exact version.
   *
   * Vulnerable CPEs are fetched once per distinct vendor/product pair instead of
   * per technology, otherwise this is one query per detected technology.
   */
  private async confirmedCveIdsByAsset(assets: AssetEntity[]): Promise<Map<number, Set<number>>> {
    const result = new Map<number, Set<number>>();
    if (assets.length === 0) return result;

    const techs = await this.techRepo.find({
      // Only the assets in this snapshot can contribute a confirmation.
      where: { matchable: true, assetId: In(assets.map((asset) => asset.id)) },
    });
    const techsByAsset = new Map<number, AssetTechEntity[]>();
    for (const tech of techs) {
      if (!tech.version) continue;
      const list = techsByAsset.get(tech.assetId) ?? [];
      list.push(tech);
      techsByAsset.set(tech.assetId, list);
    }

    const vendors = new Set<string>();
    const products = new Set<string>();
    for (const tech of techs) {
      if (tech.vendor) vendors.add(tech.vendor.toLowerCase());
      if (tech.product) products.add(tech.product.toLowerCase());
    }
    for (const asset of assets) {
      if (asset.vendor) vendors.add(asset.vendor.toLowerCase());
      if (asset.product) products.add(asset.product.toLowerCase());
    }

    const cpesByPair = new Map<string, CpeEntity[]>();
    if (vendors.size > 0 && products.size > 0) {
      try {
        const cpes = await this.cpeRepo
          .createQueryBuilder('cpe')
          .where('cpe.vulnerable = TRUE')
          .andWhere('LOWER(cpe.vendor) IN (:...vendors)', { vendors: [...vendors] })
          .andWhere('LOWER(cpe.product) IN (:...products)', { products: [...products] })
          .getMany();

        for (const cpe of cpes) {
          const key = pairKey(cpe.vendor, cpe.product);
          const list = cpesByPair.get(key) ?? [];
          list.push(cpe);
          cpesByPair.set(key, list);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Confirmed-exposure CPE lookup failed, treating matches as unverified: ${message}`);
      }
    }

    for (const asset of assets) {
      const ids = new Set<number>();
      const criteria: Array<{ vendor?: string | null; product?: string | null; version?: string | null }> = [];

      for (const tech of techsByAsset.get(asset.id) ?? []) {
        criteria.push({ vendor: tech.vendor, product: tech.product, version: tech.version });
      }
      if ((asset.vendor || asset.product) && asset.version) {
        criteria.push({ vendor: asset.vendor, product: asset.product, version: asset.version });
      }

      for (const item of criteria) {
        if (!item.vendor && !item.product) continue;
        const cpes = cpesByPair.get(pairKey(item.vendor, item.product)) ?? [];
        for (const cpe of cpes) {
          if (versionMatches(cpe, item.version)) ids.add(cpe.cveId);
        }
      }

      result.set(asset.id, ids);
    }

    return result;
  }

  private buildTrend(rows: ExposureFindingRow[], now: Date): Array<{ date: string; findings: number; critical: number }> {
    const buckets: Array<{ date: string; findings: number; critical: number }> = [];
    const index = new Map<string, { findings: number; critical: number }>();

    for (let offset = TREND_DAYS - 1; offset >= 0; offset -= 1) {
      const day = new Date(now.getTime() - offset * MS_PER_DAY).toISOString().slice(0, 10);
      const bucket = { date: day, findings: 0, critical: 0 };
      buckets.push(bucket);
      index.set(day, bucket);
    }

    for (const row of rows) {
      if (!row.published) continue;
      const day = new Date(row.published).toISOString().slice(0, 10);
      const bucket = index.get(day);
      if (!bucket) continue;
      bucket.findings += 1;
      if (row.severity === 'critical') bucket.critical += 1;
    }

    return buckets;
  }
}

function pairKey(vendor?: string | null, product?: string | null): string {
  return `${(vendor ?? '').toLowerCase()}|${(product ?? '').toLowerCase()}`;
}