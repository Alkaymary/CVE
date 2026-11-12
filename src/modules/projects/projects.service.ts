import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { In, MoreThanOrEqual, Repository } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { ProjectEntity, ProjectStatus } from '../../core/entities/project.entity';
import { ProjectFolderEntity } from '../../core/entities/project-folder.entity';
import { ProjectOwnerEntity } from '../../core/entities/project-owner.entity';
import { ProjectMemberEntity } from '../../core/entities/project-member.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { ScopeViewer } from '../auth/user-scope.service';
import { MembershipsService } from '../auth/memberships.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { CreateProjectFolderDto, UpdateProjectFolderDto } from './dto/folder.dto';
import { QueryFindingsDto } from '../exposure/dto/query-findings.dto';
import { PaginatedResult } from '../../common/paginated-result';
import { Optional } from '@nestjs/common';
import { EmailServerService } from '../delivery/email-server.service';
import { ExposureService } from '../exposure/exposure.service';
import type { ExposureFindingRow, ExposureSummary } from '../exposure/exposure.service';
import { ProjectAgendaService } from './project-agenda.service';
import type { AgendaSummary } from './project-agenda.service';
import { ProjectAssessmentService } from './project-assessment.service';
import type { AssessmentSummary } from './project-assessment.service';

export interface ProjectFolderView {
  id: number;
  name: string;
  position: number;
}

export interface ProjectSidebarItem {
  id: number;
  key: string;
  name: string;
  status: ProjectStatus;
  assetsCount: number;
  criticalFindings: number;
  /** Small data URL so the rail can show the project mark without a second call. */
  logoDataUrl: string | null;
  folderId: number | null;
}

export interface ProjectOverview {
  project: ProjectView;
  assets: number;
  findings: {
    total: number;
    bySeverity: Record<string, number>;
    byStatus: Record<string, number>;
  };
  recent: ExposureFindingRow[];
  /** Outstanding agenda work for the project; null when the tab is unavailable. */
  agenda: AgendaSummary | null;
  /** Assessment authorization and coverage; null when the tab is unavailable. */
  assessments: AssessmentSummary | null;
  /** The project's assets as a parent/child forest, for the overview map. */
  assetTree: ProjectAssetNode[];
  /** Surfaces this phase does not model yet, so the UI can say so honestly. */
  notTracked: string[];
}

/**
 * One node of the overview asset map. The children are nested rather than
 * referenced by id so the renderer needs no second pass and the shape is the
 * same one the API sends.
 */
export interface ProjectAssetNode {
  id: number;
  name: string;
  url: string | null;
  criticality: string;
  status: string;
  parentAssetId: number | null;
  /** Open findings on the asset, from the same exposure summary as the figures. */
  findings: number;
  /** Findings with a proven version match. */
  confirmed: number;
  /** The confirmed findings split by severity, printed inside the map node. */
  confirmedBySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  children: ProjectAssetNode[];
}

export interface ProjectOwnerCandidate {
  id: number;
  username: string;
  displayName: string | null;
}

export interface ProjectExposure {
  project: ProjectView;
  /** Assets in the project, including suspended ones. */
  assets: number;
  summary: ExposureSummary;
  findings: PaginatedResult<ExposureFindingRow>;
}

/** The three windows the vulnerability history reports. */
export const HISTORY_PERIODS = ['today', 'week', 'month'] as const;
export type HistoryPeriod = (typeof HISTORY_PERIODS)[number];

/** One newly recorded finding, with the asset and the advisory it belongs to. */
export interface ProjectVulnHistoryItem {
  findingId: number;
  cveId: string;
  severity: string;
  cvssScore: number | null;
  status: string;
  assetId: number;
  assetName: string;
  /** The asset address when it has one, so the row is actionable. */
  assetUrl: string | null;
  discoveredAt: string;
}

export interface ProjectVulnHistoryBucket {
  period: HistoryPeriod;
  /** First instant of the window, inclusive, in UTC. */
  from: string;
  /** Last instant of the window, inclusive, in UTC. */
  to: string;
  days: number;
  total: number;
  bySeverity: Record<string, number>;
}

export interface ProjectVulnHistory {
  project: ProjectView;
  generatedAt: string;
  /** Every window, so the tabs can state their counts without another call. */
  buckets: ProjectVulnHistoryBucket[];
  period: HistoryPeriod;
  bySeverity: Record<string, number>;
  items: ProjectVulnHistoryItem[];
  total: number;
  page: number;
  pageSize: number;
}

/** Days covered by each window, including today. */
const HISTORY_DAYS: Record<HistoryPeriod, number> = { today: 1, week: 7, month: 30 };
const DAY_MS = 24 * 60 * 60 * 1000;

/** Zeroed summary so a project without assets still has a complete shape. */
function emptyExposureSummary(): ExposureSummary {
  return {
    exposureScore: 0,
    band: 'minimal',
    exposurePerAsset: 0,
    findings: {
      total: 0,
      confirmed: 0,
      possible: 0,
      bySeverity: { critical: 0, high: 0, medium: 0, low: 0, none: 0 },
      byStatus: { open: 0, triaged: 0, mitigated: 0, closed: 0 },
    },
    assets: { total: 0, atRisk: 0, byCriticality: {} },
    newThisWeek: 0,
    confirmedRate: 0,
    assetSeverity: [],
    topAssets: [],
    topVulnerabilities: [],
    trend: [],
  };
}

export interface ProjectView {
  id: number;
  workspaceId: number;
  logoDataUrl: string | null;
  folderId: number | null;
  key: string;
  name: string;
  description: string | null;
  ownerUserId: number | null;
  /** Named SMTP relay for finding alerts; null uses the department default. */
  smtpServerId: number | null;
  status: ProjectStatus;
  assetCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Projects are the organisational boundary inside one department (ADR-0014).
 * They never carry access rules of their own yet: the department boundary and
 * the account's asset scope still decide what a viewer can read.
 */
@Injectable()
export class ProjectsService {
  constructor(
    @InjectTenantRepository(ProjectEntity) private readonly projects: Repository<ProjectEntity>,
    @InjectTenantRepository(AssetEntity) private readonly assets: Repository<AssetEntity>,
    @InjectTenantRepository(AssetVulnEntity) private readonly findings: Repository<AssetVulnEntity>,
    @InjectRepository(CveEntity) private readonly cves: Repository<CveEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly memberships: MembershipsService,
    @InjectTenantRepository(ProjectFolderEntity) private readonly folders: Repository<ProjectFolderEntity>,
    @InjectTenantRepository(ProjectOwnerEntity) private readonly projectOwners: Repository<ProjectOwnerEntity>,
    @InjectTenantRepository(ProjectMemberEntity) private readonly projectMembers: Repository<ProjectMemberEntity>,
    @Optional() private readonly exposure?: ExposureService,
    @Optional() private readonly agenda?: ProjectAgendaService,
    @Optional() private readonly assessments?: ProjectAssessmentService,
    @Optional() private readonly emailServers?: EmailServerService,
  ) {}

  /**
   * A platform administrator with no selected department sees every project,
   * matching the current asset listing. ADR-0015 narrows platform reads to
   * aggregates; that change lands with tenant routing.
   */
  async list(viewer: ScopeViewer): Promise<ProjectView[]> {
    const rows = viewer.workspaceId
      ? await this.projects.find({ where: { workspaceId: viewer.workspaceId }, order: { name: 'ASC' } })
      : viewer.role === 'admin'
        ? await this.projects.find({ order: { workspaceId: 'ASC', name: 'ASC' } })
        : [];
    if (!rows.length) return [];
    const counts = await this.assetCounts(rows.map((row) => row.id));
    return rows.map((row) => this.toView(row, counts.get(row.id) ?? 0));
  }

  async get(viewer: ScopeViewer, id: number): Promise<ProjectView> {
    const project = await this.findScoped(viewer, id);
    const counts = await this.assetCounts([project.id]);
    return this.toView(project, counts.get(project.id) ?? 0);
  }

  /**
   * Lightweight list for the project rail. Counts read from the exposure snapshot
   * so the number shown is the same number the exposure page reports.
   */
  async sidebar(viewer: ScopeViewer): Promise<ProjectSidebarItem[]> {
    const rows = await this.list(viewer);
    if (!rows.length) return [];
    const counts = await this.assetCounts(rows.map((row) => row.id));
    const critical = new Map<number, number>();
    if (this.exposure) {
      // One scoped count for every project beats one exposure snapshot per
      // project, which made the rail cost about a second for two projects.
      const projectIds = rows.map((row) => row.id);
      const projectAssets = await this.assets.find({
        where: { projectId: In(projectIds) },
        select: { id: true, projectId: true },
      });
      const perAsset = await this.exposure.criticalCountsByAsset(
        projectAssets.map((asset) => asset.id),
        viewer.workspaceId ?? null,
      );
      for (const asset of projectAssets) {
        if (asset.projectId == null) continue;
        critical.set(asset.projectId, (critical.get(asset.projectId) ?? 0) + (perAsset.get(asset.id) ?? 0));
      }
    }
    return rows.map((row) => ({
      id: row.id,
      key: row.key,
      name: row.name,
      status: row.status,
      assetsCount: counts.get(row.id) ?? row.assetCount,
      criticalFindings: critical.get(row.id) ?? 0,
      logoDataUrl: row.logoDataUrl ?? null,
      folderId: row.folderId ?? null,
    }));
  }

  /** One project's dashboard: counts, severity mix and the newest findings. */
  async overview(viewer: ScopeViewer, id: number): Promise<ProjectOverview> {
    const project = await this.get(viewer, id);
    const assetRows = await this.assets.find({
      where: { projectId: id },
      order: { name: 'ASC' },
    });
    const ids = assetRows.map((row) => row.id);
    const notTracked = ['subdomains', 'remediation'];
    const agenda = this.agenda ? await this.agenda.summary(id).catch(() => null) : null;
    const assessments = this.assessments
      ? await this.assessments.summary(id).catch(() => null)
      : null;
    if (!ids.length || !this.exposure) {
      return {
        project,
        assets: ids.length,
        findings: { total: 0, bySeverity: {}, byStatus: {} },
        recent: [],
        agenda,
        assessments,
        assetTree: this.buildAssetForest(assetRows, []),
        notTracked,
      };
    }
    const summary = await this.exposure.summary(ids, viewer.workspaceId ?? null);
    const page = await this.exposure.findings({ limit: 5, sort: 'severity' } as never, ids, viewer.workspaceId ?? null);
    return {
      project,
      assets: ids.length,
      findings: {
        total: summary.findings.total,
        bySeverity: summary.findings.bySeverity,
        byStatus: summary.findings.byStatus,
      },
      recent: page.items,
      agenda,
      assessments,
      assetTree: this.buildAssetForest(assetRows, summary.assetSeverity),
      notTracked,
    };
  }

  /**
   * Turns the project's flat asset rows into a forest.
   *
   * `parent_asset_id` is the hierarchy the asset form already writes, so the map
   * shows the structure an operator recorded rather than guessing one from host
   * names. Rows whose parent is missing, foreign or part of a cycle become roots,
   * so a bad link can never hide an asset from the map.
   */
  private buildAssetForest(
    rows: AssetEntity[],
    counts: Array<{
      assetId: number;
      total: number;
      confirmed: number;
      confirmedBySeverity?: { critical: number; high: number; medium: number; low: number };
    }>,
  ): ProjectAssetNode[] {
    const countsById = new Map(counts.map((row) => [row.assetId, row]));
    const byId = new Map<number, ProjectAssetNode>();
    for (const row of rows) {
      const count = countsById.get(row.id);
      byId.set(row.id, {
        id: row.id,
        name: row.name,
        url: row.url,
        criticality: row.criticality,
        status: row.status,
        parentAssetId: row.parentAssetId ?? null,
        findings: count?.total ?? 0,
        confirmed: count?.confirmed ?? 0,
        confirmedBySeverity: count?.confirmedBySeverity
          ?? { critical: 0, high: 0, medium: 0, low: 0 },
        children: [],
      });
    }

    const reaches = (start: number, target: number): boolean => {
      const seen = new Set<number>();
      let cursor: number | null = start;
      while (cursor != null && !seen.has(cursor)) {
        if (cursor === target) return true;
        seen.add(cursor);
        cursor = byId.get(cursor)?.parentAssetId ?? null;
      }
      return false;
    };

    const roots: ProjectAssetNode[] = [];
    for (const node of byId.values()) {
      const parent = node.parentAssetId != null ? byId.get(node.parentAssetId) : undefined;
      if (parent && parent.id !== node.id && !reaches(parent.id, node.id)) parent.children.push(node);
      else roots.push(node);
    }

    // A node that is only reachable through a cycle would otherwise be invisible.
    const attached = new Set<number>();
    const walk = (node: ProjectAssetNode) => {
      if (attached.has(node.id)) return;
      attached.add(node.id);
      node.children.sort((left, right) => left.name.localeCompare(right.name));
      node.children.forEach(walk);
    };
    roots.forEach(walk);
    for (const node of byId.values()) {
      if (!attached.has(node.id)) roots.push(node);
    }
    roots.sort((left, right) => left.name.localeCompare(right.name));
    return roots;
  }

  /** Health is the overview without the row payloads. */
  async health(viewer: ScopeViewer, id: number) {
    const overview = await this.overview(viewer, id);
    const open = Number(overview.findings.byStatus?.open ?? 0) + Number(overview.findings.byStatus?.triaged ?? 0);
    return {
      projectId: overview.project.id,
      assets: overview.assets,
      findings: overview.findings,
      openFindings: open,
      agenda: overview.agenda,
      assessments: overview.assessments,
      remediationProgress: null,
      notTracked: overview.notTracked,
    };
  }

  /**
   * One project's exposure: the same summary the global exposure page uses,
   * scoped to this project's assets, plus a filtered page of findings.
   */
  async projectExposure(
    viewer: ScopeViewer,
    id: number,
    query: QueryFindingsDto,
  ): Promise<ProjectExposure> {
    const project = await this.get(viewer, id);
    const ids = await this.assetIds(id);
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    if (!ids.length || !this.exposure) {
      return {
        project,
        assets: ids.length,
        summary: emptyExposureSummary(),
        findings: { items: [], total: 0, page, pageSize },
      };
    }
    const { summary, findings } = await this.exposure.summaryAndFindings(
      query,
      ids,
      viewer.workspaceId ?? null,
    );
    return { project, assets: ids.length, summary, findings };
  }

  /**
   * New findings on the project's assets, in three windows.
   *
   * The history answers a different question from the exposure page: not "what is
   * open now" but "what appeared lately". It therefore reads `created_at` on the
   * finding, keeps every status, and counts suspended assets too, because a gap
   * discovered before an asset was paused is still a discovery.
   */
  async vulnHistory(
    viewer: ScopeViewer,
    id: number,
    period: HistoryPeriod = 'week',
    page = 1,
    pageSize = 25,
  ): Promise<ProjectVulnHistory> {
    const project = await this.get(viewer, id);
    const ids = await this.assetIds(id);
    const now = new Date();
    const todayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0);
    const endsAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));
    const startsAt: Record<HistoryPeriod, number> = {
      today: todayStart,
      week: todayStart - (HISTORY_DAYS.week - 1) * DAY_MS,
      month: todayStart - (HISTORY_DAYS.month - 1) * DAY_MS,
    };
    const zero = (): Record<string, number> => ({ critical: 0, high: 0, medium: 0, low: 0, none: 0 });
    const emptyBuckets = (): ProjectVulnHistoryBucket[] => HISTORY_PERIODS.map((entry) => ({
      period: entry,
      from: new Date(startsAt[entry]).toISOString(),
      to: endsAt.toISOString(),
      days: HISTORY_DAYS[entry],
      total: 0,
      bySeverity: zero(),
    }));

    if (!ids.length) {
      return {
        project,
        generatedAt: now.toISOString(),
        buckets: emptyBuckets(),
        period,
        bySeverity: zero(),
        items: [],
        total: 0,
        page,
        pageSize,
      };
    }

    // The month is the widest window, so one read covers all three buckets.
    const rows = await this.findings.find({
      where: { assetId: In(ids), createdAt: MoreThanOrEqual(new Date(startsAt.month)) },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    const cveIds = [...new Set(rows.map((row) => row.cveId))];
    const cves = cveIds.length
      ? await this.cves.find({ where: { id: In(cveIds) }, select: { id: true, cveId: true, severity: true, cvssScore: true } })
      : [];
    const cveById = new Map(cves.map((cve) => [cve.id, cve]));
    const assetIds = [...new Set(rows.map((row) => row.assetId))];
    const assetRows = assetIds.length
      ? await this.assets.find({
        where: { id: In(assetIds) },
        select: { id: true, name: true, url: true, ipAddress: true },
      })
      : [];
    const assetById = new Map(assetRows.map((asset) => [asset.id, asset]));

    const items: ProjectVulnHistoryItem[] = rows.map((row) => {
      const cve = cveById.get(row.cveId);
      const asset = assetById.get(row.assetId);
      return {
        findingId: row.id,
        cveId: cve?.cveId ?? `#${row.cveId}`,
        severity: (cve?.severity ?? 'none').toLowerCase(),
        cvssScore: cve?.cvssScore ?? null,
        status: row.status,
        assetId: row.assetId,
        assetName: asset?.name ?? `#${row.assetId}`,
        assetUrl: asset?.url ?? asset?.ipAddress ?? null,
        discoveredAt: row.createdAt.toISOString(),
      };
    });

    const bucketOf = (entry: HistoryPeriod) => {
      const from = startsAt[entry];
      const inWindow = items.filter((item) => new Date(item.discoveredAt).getTime() >= from);
      const bySeverity = zero();
      for (const item of inWindow) {
        bySeverity[item.severity] = (bySeverity[item.severity] ?? 0) + 1;
      }
      return { inWindow, bySeverity };
    };

    const buckets: ProjectVulnHistoryBucket[] = HISTORY_PERIODS.map((entry) => {
      const { inWindow, bySeverity } = bucketOf(entry);
      return {
        period: entry,
        from: new Date(startsAt[entry]).toISOString(),
        to: endsAt.toISOString(),
        days: HISTORY_DAYS[entry],
        total: inWindow.length,
        bySeverity,
      };
    });

    const selected = bucketOf(period);
    const start = (page - 1) * pageSize;
    return {
      project,
      generatedAt: now.toISOString(),
      buckets,
      period,
      bySeverity: selected.bySeverity,
      items: selected.inWindow.slice(start, start + pageSize),
      total: selected.inWindow.length,
      page,
      pageSize,
    };
  }

  private async assetIds(projectId: number): Promise<number[]> {    const rows = await this.assets.find({ where: { projectId }, select: { id: true } });
    return rows.map((row) => row.id);
  }

  /** Active members of the viewer's department, for the project owner picker. */
  async ownerCandidates(viewer: ScopeViewer): Promise<ProjectOwnerCandidate[]> {
    if (viewer.workspaceId == null) return [];
    const ids = await this.memberships.userIdsInWorkspace(viewer.workspaceId);
    if (!ids.length) return [];
    const users = await this.users.find({ where: { id: In(ids), isActive: true } });
    return users
      .map((user) => ({
        id: user.id,
        username: user.username,
        displayName: user.displayName ?? null,
      }))
      .sort((left, right) => (left.displayName || left.username).localeCompare(right.displayName || right.username));
  }

  // ------------------------------- folders -------------------------------

  async listFolders(viewer: ScopeViewer): Promise<ProjectFolderView[]> {
    const rows = await this.folders.find({
      where: viewer.workspaceId == null ? {} : { workspaceId: viewer.workspaceId },
      order: { position: 'ASC', name: 'ASC' },
    });
    return rows.map((row) => this.folderView(row));
  }

  async createFolder(viewer: ScopeViewer, dto: CreateProjectFolderDto): Promise<ProjectFolderView> {
    const workspaceId = viewer.workspaceId;
    if (workspaceId == null) throw new BadRequestException('Select a workspace before creating a folder');
    const name = (dto.name || '').trim();
    if (!name) throw new BadRequestException('Folder name is required');
    const existing = await this.folders.findOne({ where: { workspaceId, name } });
    if (existing) throw new ConflictException(`Folder ${name} already exists in this department`);
    const last = await this.folders.find({ where: { workspaceId }, order: { position: 'DESC' }, take: 1 });
    const saved = await this.folders.save(this.folders.create({
      workspaceId,
      name,
      position: (last[0]?.position ?? 0) + 1,
    }));
    return this.folderView(saved);
  }

  async renameFolder(
    viewer: ScopeViewer,
    id: number,
    dto: UpdateProjectFolderDto,
  ): Promise<ProjectFolderView> {
    const folder = await this.findFolderScoped(viewer, id);
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (!name) throw new BadRequestException('Folder name is required');
      const clash = await this.folders.findOne({ where: { workspaceId: folder.workspaceId, name } });
      if (clash && clash.id !== folder.id) {
        throw new ConflictException(`Folder ${name} already exists in this department`);
      }
      folder.name = name;
    }
    const saved = await this.folders.save(folder);
    return this.folderView(saved);
  }

  /** Deleting a folder never deletes its projects; they become ungrouped. */
  async removeFolder(viewer: ScopeViewer, id: number): Promise<void> {
    const folder = await this.findFolderScoped(viewer, id);
    await this.projects.update({ folderId: folder.id }, { folderId: null });
    await this.folders.delete({ id: folder.id });
  }

  async create(viewer: ScopeViewer, dto: CreateProjectDto): Promise<ProjectView> {
    const workspaceId = viewer.workspaceId;
    if (workspaceId == null) {
      throw new BadRequestException('Select a workspace before creating a project');
    }
    const key = (dto.key || '').trim().toUpperCase();
    const name = (dto.name || '').trim();
    if (!key || !name) throw new BadRequestException('Project key and name are required');
    await this.assertOwnerInWorkspace(dto.ownerUserId, workspaceId);
    const existing = await this.projects.findOne({ where: { workspaceId, key } });
    if (existing) throw new ConflictException(`Project key ${key} already exists in this department`);
    try {
      const saved = await this.projects.save(this.projects.create({
        workspaceId,
        key,
        name,
        description: dto.description?.trim() || null,
        ownerUserId: dto.ownerUserId ?? viewer.id,
        logoDataUrl: this.cleanLogo(dto.logoDataUrl),
        folderId: await this.resolveFolder(dto.folderId, workspaceId),
        status: 'active',
      }));
      return this.toView(saved, 0);
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException(`Project key ${key} already exists in this department`);
      }
      throw error;
    }
  }

  async update(viewer: ScopeViewer, id: number, dto: UpdateProjectDto): Promise<ProjectView> {
    const project = await this.findScoped(viewer, id);
    if (dto.ownerUserId !== undefined) {
      await this.assertOwnerInWorkspace(dto.ownerUserId, project.workspaceId);
      project.ownerUserId = dto.ownerUserId;
    }
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (!name) throw new BadRequestException('Project name cannot be empty');
      project.name = name;
    }
    if (dto.description !== undefined) project.description = dto.description.trim() || null;
    if (dto.logoDataUrl !== undefined) project.logoDataUrl = this.cleanLogo(dto.logoDataUrl);
    if (dto.folderId !== undefined) project.folderId = await this.resolveFolder(dto.folderId, project.workspaceId);
    if (dto.status !== undefined) project.status = dto.status;
    if (dto.smtpServerId !== undefined) {
      project.smtpServerId = await this.resolveSmtpServer(dto.smtpServerId, project.workspaceId);
    }
    const saved = await this.projects.save(project);
    const counts = await this.assetCounts([saved.id]);
    return this.toView(saved, counts.get(saved.id) ?? 0);
  }

  /** Deleting a project with assets is refused; move the assets or archive it. */
  async remove(viewer: ScopeViewer, id: number): Promise<void> {
    const project = await this.findScoped(viewer, id);
    const count = await this.assets.count({ where: { projectId: project.id } });
    if (count > 0) {
      throw new ConflictException(
        `Project ${project.key} still holds ${count} asset(s). Move them or archive the project instead.`,
      );
    }
    // Links have no foreign key, so they are cleared before the project goes:
    // a link without a project is the orphan this prevents.
    await this.projectOwners.delete({ projectId: project.id });
    await this.projectMembers.delete({ projectId: project.id });
    await this.projects.delete(project.id);
  }

  private folderView(row: ProjectFolderEntity): ProjectFolderView {
    return { id: row.id, name: row.name, position: row.position };
  }

  private async findFolderScoped(viewer: ScopeViewer, id: number): Promise<ProjectFolderEntity> {
    const folder = await this.folders.findOne({ where: { id } });
    if (!folder) throw new NotFoundException(`Folder ${id} not found`);
    if (viewer.workspaceId != null && folder.workspaceId !== viewer.workspaceId) {
      throw new ForbiddenException('This folder belongs to another department');
    }
    return folder;
  }

  /** Null or undefined means "Ungrouped"; any id must exist in the same department. */
  private async resolveFolder(folderId: number | null | undefined, workspaceId: number): Promise<number | null> {
    if (folderId === undefined || folderId === null) return null;
    const folder = await this.folders.findOne({ where: { id: folderId } });
    if (!folder) throw new NotFoundException(`Folder ${folderId} not found`);
    if (folder.workspaceId !== workspaceId) {
      throw new BadRequestException('This folder belongs to another department');
    }
    return folder.id;
  }

  /** Null clears the named relay; any id must belong to this department's servers. */
  private async resolveSmtpServer(serverId: number | null, workspaceId: number): Promise<number | null> {
    if (serverId === null) return null;
    if (!this.emailServers) {
      throw new BadRequestException('SMTP server selection is unavailable');
    }
    await this.emailServers.assertUsable(serverId, workspaceId);
    return serverId;
  }

  private async findScoped(viewer: ScopeViewer, id: number): Promise<ProjectEntity> {
    const project = await this.projects.findOne({ where: { id } });
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    if (viewer.workspaceId != null && project.workspaceId !== viewer.workspaceId) {
      throw new ForbiddenException('This project belongs to another workspace');
    }
    return project;
  }

  /** Mirrors the department logo rules: PNG/JPEG/WebP data URL, 200 KB encoded. */
  private cleanLogo(value: string | null | undefined): string | null {
    const clean = (value ?? '').trim();
    if (!clean) return null;
    if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(clean)) {
      throw new BadRequestException('Project logo must be a PNG, JPEG or WebP data URL');
    }
    if (clean.length > 200_000) {
      throw new BadRequestException('Project logo is too large (200 KB encoded maximum)');
    }
    return clean;
  }

  private async assertOwnerInWorkspace(ownerUserId: number | null | undefined, workspaceId: number): Promise<void> {
    if (ownerUserId === undefined || ownerUserId === null) return;
    const owner = await this.users.findOne({ where: { id: ownerUserId } });
    if (!owner) throw new BadRequestException('Owner account not found');
    if (owner.role === 'admin') return;
    const memberships = await this.memberships.forUser(ownerUserId);
    if (!memberships.some((row) => row.workspaceId === workspaceId)) {
      throw new BadRequestException('Owner account must belong to this department');
    }
  }

  private async assetCounts(projectIds: number[]): Promise<Map<number, number>> {
    if (!projectIds.length) return new Map();
    const rows = await this.assets
      .createQueryBuilder('asset')
      .select('asset.project_id', 'projectId')
      .addSelect('COUNT(*)', 'count')
      .where('asset.project_id IN (:...projectIds)', { projectIds })
      .groupBy('asset.project_id')
      .getRawMany<{ projectId: number; count: string }>();
    return new Map(rows.map((row) => [Number(row.projectId), Number(row.count)]));
  }

  private toView(project: ProjectEntity, assetCount: number): ProjectView {
    return {
      id: project.id,
      workspaceId: project.workspaceId,
      logoDataUrl: project.logoDataUrl ?? null,
      folderId: project.folderId ?? null,
      key: project.key,
      name: project.name,
      description: project.description,
      ownerUserId: project.ownerUserId,
      smtpServerId: project.smtpServerId ?? null,
      status: project.status,
      assetCount,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}
