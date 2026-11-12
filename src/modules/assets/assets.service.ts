import { Inject, Injectable, Logger, NotFoundException, BadRequestException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { TenantDb } from '../../core/tenancy/tenant-repository';
import { EntitlementsService } from '../billing/entitlements.service';
import { ProjectFindingAlertsService } from './project-finding-alerts.service';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import {
  MatchResult,
  TECH_DETECTOR,
  TECH_MATCHER,
  TechDetector,
  TechCriteria,
  TechMatcher,
} from '../../core/contracts/tech.contracts';
import { AssetEntity, AssetStatus } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import { DomainEvents } from '../../core/events/domain-events';
import { AssetActivityService, type AssetActivityQuery } from '../../core/asset-activity/asset-activity.service';
import {
  resolveFindingTechnology,
  type FindingTechnologyContext,
  type FindingTechnologySource,
} from '../../core/events/finding-technology';
import {
  ASSET_CREATED,
  ASSET_DELETED,
  ASSET_UPDATED,
  FINDING_UPDATED,
  toAssetEvent,
  toFindingEvent,
} from '../../core/events/resource-events';
import { AssetsRepository } from './assets.repository';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { UpdateAssetVulnDto } from './dto/update-asset-vuln.dto';
import { UpdateTechDto } from './dto/update-tech.dto';
import { ScopeViewer, UserScopeService } from '../auth/user-scope.service';
import { exposureBand, exposureScore, findingRisk, type RiskBand } from '../exposure/risk';

export interface AssetVulnGroup {
  label: string;
  version: string | null;
  confidence: string | null;
  techId: number | null;
  vulns: AssetVulnEntity[];
}

export interface AssetAssessment {
  /** Exposure score 0-1000, the ADR-0001 model shared with the exposure page. */
  score: number;
  level: 'none' | 'low' | 'medium' | 'high' | 'critical';
  certainOpen: number;
  possibleOpen: number;
  /** Certain findings by severity (version-confirmed). */
  bySeverity: { critical: number; high: number; medium: number; low: number };
  /** Every open finding by severity, confirmed or not, matching the exposure summary. */
  bySeverityAll: { critical: number; high: number; medium: number; low: number };
}

export type AssetWithVulns = AssetEntity & {
  vulns: AssetVulnEntity[];
  techs: AssetTechEntity[];
  groups: AssetVulnGroup[];
  assessment: AssetAssessment;
};

export type AssetWithAssessment = AssetEntity & { assessment: AssetAssessment; techs: AssetTechEntity[] };

/** The exposure bands are the ADR-0001 source of truth; the asset UI has no "minimal" level. */
const BAND_TO_LEVEL: Record<RiskBand, AssetAssessment['level']> = {
  critical: 'critical',
  high: 'high',
  medium: 'medium',
  low: 'low',
  minimal: 'none',
};

const ASSET_EVENT_FIELDS = [
  'name',
  'vendor',
  'product',
  'version',
  'criticality',
  'status',
  'url',
  'ipAddress',
  'projectId',
  'parentAssetId',
] as const;

function changedAssetFields(current: AssetEntity, updated: AssetEntity): string[] {
  return ASSET_EVENT_FIELDS.filter((field) => current[field] !== updated[field]);
}

function safeAssetValue(field: typeof ASSET_EVENT_FIELDS[number], value: unknown): unknown {
  if (field !== 'url' || typeof value !== 'string') return value;
  try { return new URL(value).host; } catch { return null; }
}

function assetFieldChanges(current: AssetEntity, updated: AssetEntity, fields: string[]) {
  return Object.fromEntries(fields.map((field) => {
    const key = field as typeof ASSET_EVENT_FIELDS[number];
    return [key, { before: safeAssetValue(key, current[key]), after: safeAssetValue(key, updated[key]) }];
  }));
}

function technologySnapshot(tech: AssetTechEntity) {
  return {
    name: tech.name,
    vendor: tech.vendor,
    product: tech.product,
    version: tech.version,
    confidence: tech.confidence,
    matchable: tech.matchable,
  };
}

function technologyIdentity(tech: AssetTechEntity): string {
  return [tech.name, tech.vendor, tech.product].map((value) => (value || '').trim().toLowerCase()).join('\u0000');
}

function technologyInventoryDiff(before: AssetTechEntity[], after: AssetTechEntity[]) {
  const oldByIdentity = new Map(before.map((tech) => [technologyIdentity(tech), tech]));
  const newByIdentity = new Map(after.map((tech) => [technologyIdentity(tech), tech]));
  const added = after.filter((tech) => !oldByIdentity.has(technologyIdentity(tech))).map(technologySnapshot);
  const removed = before.filter((tech) => !newByIdentity.has(technologyIdentity(tech))).map(technologySnapshot);
  const changed = after.flatMap((tech) => {
    const old = oldByIdentity.get(technologyIdentity(tech));
    if (!old) return [];
    const changes: Record<string, { before: unknown; after: unknown }> = {};
    for (const field of ['version', 'confidence', 'matchable'] as const) {
      if (old[field] !== tech[field]) changes[field] = { before: old[field], after: tech[field] };
    }
    return Object.keys(changes).length ? [{ technology: technologySnapshot(tech), changes }] : [];
  });
  return { added, removed, changed };
}

function assetHistorySnapshot(asset: AssetEntity) {
  let host: string | null = null;
  if (asset.url) {
    try { host = new URL(asset.url).host; } catch { host = null; }
  }
  return {
    name: asset.name,
    host,
    vendor: asset.vendor,
    product: asset.product,
    version: asset.version,
    criticality: asset.criticality,
    status: asset.status,
    ipAddress: asset.ipAddress,
    serviceId: asset.serviceId,
    taskId: asset.taskId,
  };
}

/**
 * Layer 2: asset lifecycle and composition.
 *
 * This service holds no detection rules and no matching rules. It sequences the
 * two through the Layer 3 contracts, and owns what happens to an asset's state.
 * A suspended asset is inert: it keeps its findings, it is still readable, and
 * neither matching nor exposure touches it.
 */
@Injectable()
export class AssetsService {
  private readonly logger = new Logger(AssetsService.name);

  constructor(
    private readonly assets: AssetsRepository,
    @Inject(TECH_DETECTOR) private readonly techDetect: TechDetector,
    @Inject(TECH_MATCHER) private readonly matcher: TechMatcher,
    private readonly events: DomainEvents,
    private readonly tenantDb: TenantDb,
    private readonly activity: AssetActivityService,
    private readonly alerts: ProjectFindingAlertsService,
    private readonly scope: UserScopeService,
    @InjectRepository(CveEntity) private readonly cves: Repository<CveEntity>,
    private readonly entitlements: EntitlementsService,
  ) {}

  async create(dto: CreateAssetDto, viewer?: ScopeViewer): Promise<AssetEntity> {
    const workspaceId = viewer?.workspaceId ?? null;
    if (viewer && workspaceId === null) {
      throw new BadRequestException('Select a workspace before creating an asset');
    }
    await this.assertPlacementWorkspace(dto, workspaceId);
    await this.assertProjectInWorkspace(dto.projectId, workspaceId);
    await this.assertParentInWorkspace(dto.parentAssetId, workspaceId);
    await this.entitlements.assert(workspaceId, 'assets');
    let asset: AssetEntity;
    try {
      asset = await this.tenantDb.transaction(async (manager) => {
        const created = await this.assets.createAsset(dto, manager, workspaceId);
        await this.events.emitDurable(ASSET_CREATED, toAssetEvent(created), manager);
        await this.activity.record({
          assetId: created.id,
          assetName: created.name,
          category: 'asset',
          action: 'asset.created',
          outcome: 'success',
            details: { asset: assetHistorySnapshot(created) },
        }, manager);
        return created;
      });
    } catch (error) {
      const code = (error as { driverError?: { code?: string }; code?: string }).driverError?.code
        ?? (error as { code?: string }).code;
      if (error instanceof QueryFailedError && code === '23505') {
        throw new ConflictException('An asset with this name already exists in this workspace');
      }
      throw error;
    }
    if (viewer) {
      const allowed = await this.scope.allowedAssetIds(viewer);
      if (allowed !== null) await this.scope.addDirectAsset(viewer.id, asset.id, viewer.workspaceId);
    }
    try {
      if (dto.url) {
        // detectExisting runs detection then matching. Detection alone would leave
        // a URL-created asset unmatched until someone hit /match by hand.
        await this.detectExisting(asset.id);
      } else {
        await this.runMatch(asset.id);
      }
    } catch (error) {
      // The inventory row is already committed; a failed detection must not turn
      // a successful creation into an HTTP error. The explicit re-detect action
      // still surfaces the failure to the operator.
      this.logger.warn(`Post-create detection failed for asset ${asset.id}: ${this.errorMessage(error)}`);
    }
    return asset;
  }

  /** A created asset may only be placed under topology nodes of its workspace. */
  private async assertPlacementWorkspace(dto: CreateAssetDto, workspaceId: number | null): Promise<void> {
    if (workspaceId === null) return;
    if (dto.serviceId != null) {
      const service = await this.tenantDb.getRepository(ServiceEntity).findOne({ where: { id: dto.serviceId } });
      if (!service) throw new NotFoundException(`Service ${dto.serviceId} not found`);
      if (service.workspaceId !== workspaceId) {
        throw new BadRequestException('The selected service belongs to another workspace');
      }
    }
    if (dto.taskId != null) {
      const task = await this.tenantDb.getRepository(TaskEntity).findOne({ where: { id: dto.taskId } });
      if (!task) throw new NotFoundException(`Task ${dto.taskId} not found`);
      if (task.workspaceId !== workspaceId) {
        throw new BadRequestException('The selected task belongs to another workspace');
      }
      if (dto.serviceId != null && task.serviceId !== dto.serviceId) {
        throw new BadRequestException('The selected task does not belong to the selected service');
      }
    }
  }

  /**
   * A project must belong to the same department as the asset. Archived
   * projects keep their assets but refuse new ones (ADR-0014).
   */
  /** A subdomain must hang under an asset of the same department. */
  private async assertParentInWorkspace(
    parentId: number | null | undefined,
    workspaceId: number | null,
  ): Promise<void> {
    if (parentId === undefined || parentId === null) return;
    const parent = await this.assets.findById(parentId);
    if (!parent) throw new NotFoundException(`Parent asset ${parentId} not found`);
    if (workspaceId !== null && parent.workspaceId !== workspaceId) {
      throw new ForbiddenException('The parent asset belongs to another workspace');
    }
  }

  private async assertProjectInWorkspace(
    projectId: number | null | undefined,
    workspaceId: number | null,
  ): Promise<void> {
    if (projectId === undefined || projectId === null) return;
    if (workspaceId === null) {
      throw new BadRequestException('Select a workspace before assigning an asset to a project');
    }
    const project = await this.tenantDb.getRepository(ProjectEntity).findOne({ where: { id: projectId } });
    if (!project) throw new NotFoundException(`Project ${projectId} not found`);
    if (project.workspaceId !== workspaceId) {
      throw new ForbiddenException('This project belongs to another workspace');
    }
    if (project.status === 'archived') {
      throw new BadRequestException('This project is archived; reopen it before assigning assets');
    }
  }

  list(viewer?: ScopeViewer, projectId?: number): Promise<AssetWithAssessment[]> {
    return this.listWithAssessment(viewer, { projectId });
  }

  async history(assetId: number, query: AssetActivityQuery | undefined, viewer?: ScopeViewer) {
    if (viewer) await this.assertAccess(viewer, assetId);
    return this.activity.list(assetId, query ?? {});
  }

  /** Append-only detection runs for one asset, newest first (ADR-0033). */
  async detectionHistory(assetId: number, viewer?: ScopeViewer) {
    if (viewer) await this.assertAccess(viewer, assetId);
    return this.assets.findDetections(assetId);
  }

  /** Workspace boundary plus the account's asset scope. */
  private async technologyContextForFinding(
    asset: AssetEntity | null | undefined,
    techs: AssetTechEntity[],
    cveId: number,
  ): Promise<FindingTechnologyContext> {
    const sources: FindingTechnologySource[] = [];
    for (const tech of techs) {
      if (!tech.matchable) continue;
      sources.push({
        name: tech.name,
        vendor: tech.vendor,
        product: tech.product,
        version: tech.version,
        confidence: tech.confidence,
        matchedCveIds: new Set(
          await this.matcher.findMatchingCveIdsFor({
            vendor: tech.vendor,
            product: tech.product,
            version: tech.version,
          }),
        ),
      });
    }
    if (asset && (asset.vendor || asset.product)) {
      sources.push({
        name: [asset.vendor, asset.product].filter(Boolean).join(' '),
        vendor: asset.vendor ?? '',
        product: asset.product ?? '',
        version: asset.version,
        confidence: null,
        matchedCveIds: new Set(
          await this.matcher.findMatchingCveIdsFor({
            vendor: asset.vendor,
            product: asset.product,
            version: asset.version,
          }),
        ),
      });
    }
    return resolveFindingTechnology(cveId, sources);
  }

  private async assertAccess(viewer: ScopeViewer, assetId: number): Promise<void> {
    const asset = await this.assets.findById(assetId);
    if (!asset) {
      throw new NotFoundException(`Asset ${assetId} not found`);
    }
    if (viewer.workspaceId != null && asset.workspaceId !== viewer.workspaceId) {
      throw new ForbiddenException('This asset belongs to another workspace');
    }
    await this.scope.assertAsset(viewer, assetId);
  }

  async listWithAssessment(
    viewer?: ScopeViewer,
    filters?: { projectId?: number },
  ): Promise<AssetWithAssessment[]> {
    let assets = filters?.projectId != null
      ? await this.assets.findByProject(filters.projectId)
      : await this.assets.findAll();
    if (viewer?.workspaceId != null) {
      assets = assets.filter((asset) => asset.workspaceId === viewer.workspaceId);
    }
    if (viewer) {
      const allowed = await this.scope.allowedAssetIds(viewer);
      if (allowed !== null) {
        const allowedSet = new Set(allowed);
        assets = assets.filter((asset) => allowedSet.has(asset.id));
      }
    }
    if (!assets.length) return [];

    // Fetch findings and detections for the entire page in two queries instead
    // of issuing two separate queries per asset (the previous N+1 bottleneck).
    const ids = assets.map((asset) => asset.id);
    const [allVulns, allTechs] = await Promise.all([
      this.assets.findVulnsForAssets(ids),
      this.assets.findTechsForAssets(ids),
    ]);
    const vulnsByAsset = new Map<number, AssetVulnEntity[]>();
    const techsByAsset = new Map<number, AssetTechEntity[]>();
    for (const vuln of allVulns) {
      const rows = vulnsByAsset.get(vuln.assetId) || [];
      rows.push(vuln);
      vulnsByAsset.set(vuln.assetId, rows);
    }
    for (const tech of allTechs) {
      const rows = techsByAsset.get(tech.assetId) || [];
      rows.push(tech);
      techsByAsset.set(tech.assetId, rows);
    }

    // Match tuples recur across many assets. Cache the in-flight promise so one
    // page makes at most one CPE lookup per vendor/product/version tuple.
    const matchCache = new Map<string, Promise<number[]>>();
    return Promise.all(assets.map(async (asset) => {
      const vulns = vulnsByAsset.get(asset.id) || [];
      const techs = techsByAsset.get(asset.id) || [];
      const assessment = await this.computeAssessment(asset, vulns, techs, matchCache);
      return { ...asset, techs, assessment };
    }));
  }

  async getWithVulns(id: number, viewer?: ScopeViewer): Promise<AssetWithVulns> {
    if (viewer) await this.assertAccess(viewer, id);
    const asset = await this.assets.findById(id);
    if (!asset) {
      throw new NotFoundException(`Asset ${id} not found`);
    }
    const [vulns, techs] = await Promise.all([this.assets.findVulns(id), this.assets.findTechs(id)]);
    const [groups, assessment] = await Promise.all([
      this.buildGroups(asset, vulns, techs),
      this.computeAssessment(asset, vulns, techs),
    ]);
    return { ...asset, vulns, techs, groups, assessment };
  }

  /**
   * A suspended asset scores 0 by definition — it is out of scope, not clean.
   * Reporting its real score would keep a decommissioned asset in the risk
   * ranking forever.
   */
  private async computeAssessment(
    asset: AssetEntity,
    vulns: AssetVulnEntity[],
    techs: AssetTechEntity[],
    matchCache = new Map<string, Promise<number[]>>(),
  ): Promise<AssetAssessment> {
    const empty: AssetAssessment = {
      score: 0,
      level: 'none',
      certainOpen: 0,
      possibleOpen: 0,
      bySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
      bySeverityAll: { critical: 0, high: 0, medium: 0, low: 0 },
    };
    if (asset.status !== AssetStatus.ACTIVE) {
      return empty;
    }

    const criteria: TechCriteria[] = techs
      .filter((tech) => tech.matchable && tech.version)
      .map((tech) => ({ vendor: tech.vendor, product: tech.product, version: tech.version }));
    if ((asset.vendor || asset.product) && asset.version) {
      criteria.push({ vendor: asset.vendor, product: asset.product, version: asset.version });
    }
    const matchSets = await Promise.all(criteria.map((item) => this.findMatchesCached(item, matchCache)));
    const certainCveIds = new Set<number>(matchSets.flat());

    const active = vulns.filter((vuln) => vuln.status === VulnStatus.OPEN || vuln.status === VulnStatus.TRIAGED);
    const now = new Date();
    const weights: number[] = [];
    let certainOpen = 0;
    let possibleOpen = 0;
    const bySeverity = { critical: 0, high: 0, medium: 0, low: 0 };
    const bySeverityAll = { critical: 0, high: 0, medium: 0, low: 0 };

    for (const vuln of active) {
      const severity = vuln.cve?.severity?.toUpperCase() ?? 'NONE';
      if (severity === 'CRITICAL') bySeverityAll.critical += 1;
      else if (severity === 'HIGH') bySeverityAll.high += 1;
      else if (severity === 'MEDIUM') bySeverityAll.medium += 1;
      else if (severity === 'LOW') bySeverityAll.low += 1;

      // One weighting rule for every screen: severity x certainty x criticality
      // x status x recency, exactly as the exposure page computes it.
      const confirmed = certainCveIds.has(vuln.cveId);
      const risk = findingRisk(
        {
          severity: vuln.cve?.severity,
          cvssScore: vuln.cve?.cvssScore,
          published: vuln.cve?.published,
          status: vuln.status,
          confirmed,
          criticality: asset.criticality,
        },
        now,
      );
      weights.push(risk.weight);

      if (confirmed) {
        certainOpen += 1;
        if (severity === 'CRITICAL') bySeverity.critical += 1;
        else if (severity === 'HIGH') bySeverity.high += 1;
        else if (severity === 'MEDIUM') bySeverity.medium += 1;
        else if (severity === 'LOW') bySeverity.low += 1;
      } else {
        possibleOpen += 1;
      }
    }

    const score = exposureScore(weights);
    return {
      score,
      level: BAND_TO_LEVEL[exposureBand(score)],
      certainOpen,
      possibleOpen,
      bySeverity,
      bySeverityAll,
    };
  }

  private findMatchesCached(
    criteria: TechCriteria,
    cache: Map<string, Promise<number[]>>,
  ): Promise<number[]> {
    const key = [criteria.vendor, criteria.product, criteria.version].map((part) => (part || '').trim().toLowerCase()).join('\u0000');
    let match = cache.get(key);
    if (!match) {
      match = this.matcher.findMatchingCveIdsFor(criteria);
      cache.set(key, match);
    }
    return match;
  }

  private async buildGroups(
    asset: AssetEntity,
    vulns: AssetVulnEntity[],
    techs: AssetTechEntity[],
  ): Promise<AssetVulnGroup[]> {
    const groups: AssetVulnGroup[] = [];
    const claimed = new Set<number>();

    for (const tech of techs) {
      if (!tech.matchable) {
        continue;
      }
      const ids = new Set(
        await this.matcher.findMatchingCveIdsFor({
          vendor: tech.vendor,
          product: tech.product,
          version: tech.version,
        }),
      );
      const groupVulns = vulns.filter((vuln) => ids.has(vuln.cveId) && !claimed.has(vuln.id));
      groupVulns.forEach((vuln) => claimed.add(vuln.id));
      if (groupVulns.length > 0) {
        groups.push({
          label: tech.name,
          version: tech.version,
          confidence: tech.confidence,
          techId: tech.id,
          vulns: groupVulns,
        });
      }
    }

    if (asset.vendor || asset.product) {
      const ids = new Set(
        await this.matcher.findMatchingCveIdsFor({
          vendor: asset.vendor,
          product: asset.product,
          version: asset.version,
        }),
      );
      const manualVulns = vulns.filter((vuln) => ids.has(vuln.cveId) && !claimed.has(vuln.id));
      manualVulns.forEach((vuln) => claimed.add(vuln.id));
      if (manualVulns.length > 0) {
        groups.push({
          label: `${asset.vendor ?? ''}${asset.vendor && asset.product ? ':' : ''}${asset.product ?? ''}`,
          version: asset.version,
          confidence: null,
          techId: null,
          vulns: manualVulns,
        });
      }
    }

    const leftovers = vulns.filter((vuln) => !claimed.has(vuln.id));
    if (leftovers.length > 0) {
      groups.push({ label: '', version: null, confidence: null, techId: null, vulns: leftovers });
    }
    return groups;
  }

  async remove(id: number, viewer?: ScopeViewer): Promise<void> {
    if (viewer) await this.assertAccess(viewer, id);
    await this.tenantDb.transaction(async (manager) => {
      const asset = await this.assets.findById(id, manager);
      if (!asset) {
        throw new NotFoundException(`Asset ${id} not found`);
      }
      const deleted = await this.assets.deleteById(id, manager);
      if (!deleted) {
        throw new NotFoundException(`Asset ${id} not found`);
      }
      await this.activity.record({
        assetId: asset.id,
        assetName: asset.name,
        category: 'asset',
        action: 'asset.deleted',
        outcome: 'success',
        details: { asset: assetHistorySnapshot(asset) },
      }, manager);
      await this.events.emitDurable(ASSET_DELETED, toAssetEvent(asset), manager);
    });
  }

  /**
   * Resuming re-runs matching, because the corpus grew while the asset was out
   * of scope and its findings were deliberately left alone.
   */
  async update(id: number, dto: UpdateAssetDto, viewer?: ScopeViewer): Promise<AssetEntity> {
    if (viewer) await this.assertAccess(viewer, id);
    const current = await this.assets.findById(id);
    if (!current) {
      throw new NotFoundException(`Asset ${id} not found`);
    }
    if (dto.projectId !== undefined) {
      await this.assertProjectInWorkspace(dto.projectId, current.workspaceId);
    }
    if (dto.parentAssetId !== undefined) {
      await this.assertParentInWorkspace(dto.parentAssetId, current.workspaceId);
      if (dto.parentAssetId === id) {
        throw new BadRequestException('An asset cannot be its own parent');
      }
    }

    const resumed = dto.status === AssetStatus.ACTIVE && current.status !== AssetStatus.ACTIVE;
    const updated = await this.tenantDb.transaction(async (manager) => {
      const row = await this.assets.updateAsset(id, dto, manager);
      if (!row) {
        throw new NotFoundException(`Asset ${id} not found`);
      }
      const changedFields = changedAssetFields(current, row);
      if (changedFields.length > 0) {
        await this.events.emitDurable(
          ASSET_UPDATED,
          { ...toAssetEvent(row), changedFields },
          manager,
        );
        await this.activity.record({
          assetId: row.id,
          assetName: row.name,
          category: 'asset',
          action: changedFields.includes('status')
            ? row.status === AssetStatus.SUSPENDED ? 'asset.suspended' : 'asset.resumed'
            : 'asset.updated',
          outcome: 'success',
          details: { changedFields, changes: assetFieldChanges(current, row, changedFields) },
        }, manager);
      }
      return row;
    });

    if (resumed) {
      this.logger.log(`Asset ${id} resumed, re-running match`);
      await this.runMatch(id);
    }
    return updated;
  }

  async suspend(id: number, viewer?: ScopeViewer): Promise<AssetEntity> {
    if (viewer) await this.assertAccess(viewer, id);
    return this.setStatus(id, AssetStatus.SUSPENDED);
  }

  async resume(id: number, viewer?: ScopeViewer): Promise<AssetEntity> {
    if (viewer) await this.assertAccess(viewer, id);
    return this.setStatus(id, AssetStatus.ACTIVE);
  }

  private async setStatus(id: number, status: AssetStatus): Promise<AssetEntity> {
    const asset = await this.tenantDb.transaction(async (manager) => {
      const current = await this.assets.findById(id, manager);
      if (!current) {
        throw new NotFoundException(`Asset ${id} not found`);
      }
      const changed = await this.assets.setStatus(id, status, manager);
      if (!changed) {
        throw new NotFoundException(`Asset ${id} not found`);
      }
      const row = await this.assets.findById(id, manager);
      if (!row) {
        throw new NotFoundException(`Asset ${id} not found`);
      }
      if (current.status !== status) {
        await this.events.emitDurable(
          ASSET_UPDATED,
          { ...toAssetEvent(row), changedFields: ['status'] },
          manager,
        );
        await this.activity.record({
          assetId: row.id,
          assetName: row.name,
          category: 'asset',
          action: status === AssetStatus.SUSPENDED ? 'asset.suspended' : 'asset.resumed',
          outcome: 'success',
          details: { statusBefore: current.status, statusAfter: row.status },
        }, manager);
      }
      return row;
    });
    if (status === AssetStatus.ACTIVE) {
      await this.runMatch(id);
    }
    return asset;
  }

  async updateVuln(id: number, dto: UpdateAssetVulnDto, viewer?: ScopeViewer): Promise<AssetVulnEntity> {
    return this.tenantDb.transaction(async (manager) => {
      const row = await this.assets.findVulnById(id, manager);
      if (!row) {
        throw new NotFoundException(`Asset vulnerability ${id} not found`);
      }
      if (viewer) await this.assertAccess(viewer, row.assetId);
      const previous = { status: row.status, notes: row.notes };
      if (dto.status !== undefined) {
        row.status = dto.status;
      }
      if (dto.notes !== undefined) {
        row.notes = dto.notes;
      }
      const saved = await this.assets.saveVuln(row, manager);
      const changedFields = (['status', 'notes'] as const)
        .filter((field) => previous[field] !== saved[field]);
      if (changedFields.length > 0) {
        const asset = await this.assets.findById(saved.assetId, manager);
        const advisory = await this.cves.findOne({ where: { id: saved.cveId } });
        const techs = await this.assets.findTechs(saved.assetId, manager);
        const tech = await this.technologyContextForFinding(asset, techs, saved.cveId);
        await this.events.emitDurable(
          FINDING_UPDATED,
          {
            ...toFindingEvent(saved, {
              assetName: asset?.name ?? null,
              assetUrl: asset?.url ?? null,
              cveId: advisory?.cveId ?? null,
              severity: advisory?.severity ?? null,
              cvssScore: advisory?.cvssScore ?? null,
              technology: tech.technology,
              technologyVendor: tech.technologyVendor,
              technologyProduct: tech.technologyProduct,
              technologyVersion: tech.technologyVersion,
              confidence: tech.confidence,
              certainty: tech.certainty,
            }),
            changedFields: [...changedFields],
          },
          manager,
        );
        await this.activity.record({
          assetId: saved.assetId,
          assetName: asset?.name ?? `Asset #${saved.assetId}`,
          category: 'finding',
          action: 'finding.updated',
          outcome: 'success',
          details: {
            findingId: saved.id,
            vulnerabilityId: saved.cveId,
            changedFields: [...changedFields],
            ...(previous.status !== saved.status ? { statusBefore: previous.status, statusAfter: saved.status } : {}),
            ...(previous.notes !== saved.notes ? { notesChanged: true } : {}),
          },
        }, manager);
      }
      return saved;
    });
  }

  async rematch(id: number, viewer?: ScopeViewer): Promise<{ matched: number }> {
    if (viewer) await this.assertAccess(viewer, id);
    const result = await this.runMatch(id);
    const asset = await this.assets.findById(id);
    await this.activity.record({
      assetId: id,
      assetName: asset?.name ?? `Asset #${id}`,
      category: 'matching',
      action: 'matching.manual',
      outcome: result.skipped ? 'warning' : 'success',
      details: { matchedCount: result.cveIds.length, skipped: result.skipped, prunedCount: result.pruned },
    });
    return { matched: result.cveIds.length };
  }

  async updateTech(
    assetId: number,
    techId: number,
    dto: UpdateTechDto,
    viewer?: ScopeViewer,
  ): Promise<{ tech: AssetTechEntity; matched: number }> {
    if (viewer) await this.assertAccess(viewer, assetId);
    const tech = await this.tenantDb.transaction(async (manager) => {
      const current = await this.assets.findTechById(techId, manager);
      if (!current || current.assetId !== assetId) {
        throw new NotFoundException(`Technology ${techId} not found on asset ${assetId}`);
      }
      if (dto.version === undefined) return current;
      const version = dto.version.trim() === '' ? null : dto.version.trim();
      const before = current.version;
      if (before !== version) {
        await this.assets.updateTechVersion(techId, version, manager);
        current.version = version;
        const asset = await this.assets.findById(assetId, manager);
        await this.activity.record({
          assetId,
          assetName: asset?.name ?? `Asset #${assetId}`,
          category: 'technology',
          action: 'technology.version.updated',
          outcome: 'success',
          details: {
            technology: { name: current.name, vendor: current.vendor, product: current.product },
            versionBefore: before,
            versionAfter: version,
          },
        }, manager);
      }
      return current;
    });
    const result = await this.runMatch(assetId);
    return { tech, matched: result.cveIds.length };
  }

  async detectExisting(id: number, viewer?: ScopeViewer): Promise<{ techs: AssetTechEntity[]; matched: number }> {
    if (viewer) await this.assertAccess(viewer, id);
    const asset = await this.assets.findById(id);
    if (!asset) {
      throw new NotFoundException(`Asset ${id} not found`);
    }
    if (!asset.url) {
      throw new NotFoundException('Asset has no URL to detect');
    }
    await this.entitlements.assert(asset.workspaceId, 'scans');
    const techs = await this.detectAndMatch(asset.id, asset.url);
    const result = await this.runMatch(asset.id);
    return { techs, matched: result.cveIds.length };
  }

  /**
   * Re-detect technologies on every active asset that has a URL, then re-match it.
   *
   * Sequential on purpose: each detection can drive a browser, so running them in
   * parallel would spike memory and hit the targets all at once. A failure on one
   * asset is logged and does not stop the pass.
   */
  async redetectAll(): Promise<{ total: number; processed: number }> {
    const assets = await this.assets.findByStatus(AssetStatus.ACTIVE);
    if (this.techDetect.isAvailable && !this.techDetect.isAvailable()) {
      const withUrl = assets.filter((asset) => asset.url).length;
      this.logger.warn(
        `Tech detection unavailable: Wappalyzer extension not found. Skipping re-detect of ${withUrl} assets (set WAPPALYZER_EXTENSION_PATH to its unpacked directory).`,
      );
      return { total: withUrl, processed: 0 };
    }
    let total = 0;
    let processed = 0;
    for (const asset of assets) {
      if (!asset.url) continue;
      total += 1;
      try {
        await this.detectAndMatch(asset.id, asset.url);
        await this.runMatch(asset.id);
        processed += 1;
      } catch (error) {
        this.logger.warn(`Re-detect failed for asset ${asset.id}: ${this.errorMessage(error)}`);
      }
    }
    return { total, processed };
  }

  /**
   * Re-match every active asset. Returns the CVE count for backward
   * compatibility with the old numeric contract.
   */
  async matchAll(): Promise<number> {
    const assets = await this.assets.findByStatus(AssetStatus.ACTIVE);
    let total = 0;
    for (const asset of assets) {
      const result = await this.runMatch(asset.id);
      total += result.cveIds.length;
    }
    return total;
  }

  private async runMatch(assetId: number): Promise<MatchResult> {
    const result = await this.matcher.matchAsset(assetId);
    if (result.skipped && result.reason) {
      this.logger.warn(`Match skipped for asset ${assetId}: ${result.reason}`);
    }
    // New findings are announced once per department digest, not per row: the
    // alert service batches them so a corpus update cannot send a mail storm.
    if (result.addedIds?.length) {
      // Fire and forget: the alert batches for 15s and must never delay a match.
      void this.alerts.notifyForAsset(assetId, result.addedIds);
    }
    return result;
  }

  private async detectAndMatch(assetId: number, url: string): Promise<AssetTechEntity[]> {
    const startedAt = new Date();
    try {
      const before = await this.assets.findTechs(assetId);
      const detected = await this.techDetect.detect(url);
      const { techs, assetName } = await this.tenantDb.transaction(async (manager) => {
        const techs = await this.assets.replaceTechs(assetId, detected, manager);
        // Same transaction as the inventory swap: a run row never exists without
        // the technologies it observed, and the history never lags the current state.
        await this.assets.recordDetection(assetId, 'succeeded', detected, startedAt, null, manager);
        const asset = await this.assets.findById(assetId, manager);
        const assetName = asset?.name ?? `Asset #${assetId}`;
        const changes = technologyInventoryDiff(before, techs);
        if (changes.added.length || changes.removed.length || changes.changed.length) {
          await this.activity.record({
            assetId,
            assetName,
            category: 'technology',
            action: 'technology.detection.completed',
            outcome: 'success',
            details: { detectedCount: techs.length, ...changes },
          }, manager);
        }
        return { techs, assetName };
      });
      this.logger.log(
        `Detected ${techs.length} technologies for asset ${assetId} (${assetName}): ${techs
          .map((tech) => `${tech.name}${tech.version ? ` ${tech.version}` : ''}`)
          .join(', ')}`,
      );
      return techs;
    } catch (error) {
      // A failed detection must not wipe the previous tech list, and must not
      // be read as "no technologies". Existing findings stay as they are.
      this.logger.warn(`Tech detection failed for asset ${assetId}: ${this.errorMessage(error)}`);
      try {
        await this.assets.recordDetection(
          assetId,
          'failed',
          [],
          startedAt,
          error instanceof Error ? error.name : 'UnknownError',
        );
      } catch (recordError) {
        this.logger.error(`Could not record failed detection run for asset ${assetId}: ${this.errorMessage(recordError)}`);
      }
      try {
        const asset = await this.assets.findById(assetId);
        await this.activity.record({
          assetId,
          assetName: asset?.name ?? `Asset #${assetId}`,
          category: 'technology',
          action: 'technology.detection.failed',
          outcome: 'failed',
          details: { inventoryRetained: true, failureType: error instanceof Error ? error.name : 'UnknownError' },
        });
      } catch (activityError) {
        this.logger.error(`Could not record failed technology detection for asset ${assetId}: ${this.errorMessage(activityError)}`);
      }
      return this.assets.findTechs(assetId);
    }
  }

  private assetHistorySnapshot(asset: AssetEntity) {
    return assetHistorySnapshot(asset);
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
