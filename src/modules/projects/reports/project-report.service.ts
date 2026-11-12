import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'node:crypto';
import { In, Repository } from 'typeorm';
import { AssetEntity, AssetStatus } from '../../../core/entities/asset.entity';
import { AssetTechEntity } from '../../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../../core/entities/asset-vuln.entity';
import { ContainerEntity } from '../../../core/entities/container.entity';
import { PersonEntity } from '../../../core/entities/person.entity';
import { ProjectOwnerEntity } from '../../../core/entities/project-owner.entity';
import { ReportExportEntity } from '../../../core/entities/report-export.entity';
import {
  ASSESSMENT_AUTHORIZATION_STATUSES,
  AssessmentKind,
  AssessmentStatus,
  AssessmentWindowState,
} from '../../../core/entities/project-assessment.entity';
import { ProjectEntity } from '../../../core/entities/project.entity';
import { ServiceEntity } from '../../../core/entities/service.entity';
import { UserEntity } from '../../../core/entities/user.entity';
import { WorkspaceEntity } from '../../../core/entities/workspace.entity';
import { InjectTenantRepository } from '../../../core/tenancy/tenant-repository';
import { AuditService } from '../../audit/audit.service';
import { ScopeViewer } from '../../auth/user-scope.service';
import { ExposureService, ExposureSummary } from '../../exposure/exposure.service';
import {
  AssessmentsView,
  AssessmentView,
  ProjectAssessmentService,
} from '../project-assessment.service';
import {
  fill,
  reportCell,
  reportDay,
  reportFileSlug,
  reportLtr,
  reportMoment,
  reportPercent,
  reportRange,
} from './report-format';
import { ReportLabels, reportLabels } from './report-labels';
import { renderReportDocx } from './report-docx';
import { renderReportPdf } from './report-pdf';
import { classifyStack, TechStack } from './tech-stack';
import {
  AssetTechnology,
  gapProductNames,
  groupTechnologiesByAsset,
  hasVersion,
} from './report-tech';
import {
  GeneratedReport,
  REPORT_CONTENT_TYPES,
  REPORT_EXTENSIONS,
  REPORT_FORMATS,
  REPORT_KINDS,
  REPORT_LANGS,
  REPORT_PERIODS,
  ReportBlock,
  ReportCatalog,
  ReportDocument,
  ReportLang,
  ReportMeta,
  ReportPeriod,
  ReportRequest,
  ReportSection,
  ReportStat,
  ReportWindow,
  reportDateStamp,
  reportDocumentId,
  resolveReportWindow,
  withinWindow,
} from './report-types';

/** A printed table stays readable at this length; the count is always stated. */
const MAX_TABLE_ROWS = 200;
/** Detail blocks are bounded so one neglected project cannot produce a book. */
const MAX_DETAIL_BLOCKS = 25;
/** Asset names listed inline before the sentence becomes noise. */
const MAX_NAME_LIST = 12;
/** Technology rows printed under one asset before the block stops being readable. */
const MAX_ASSET_TECH_ROWS = 20;
/** The archive list is bounded; the count is stated when it is cut. */
const MAX_EXPORTS = 200;

export interface ReportActorContext {
  ipAddress?: string | null;
}

/** One archived document, without the bytes it stores. */
export interface ReportExportView {
  id: number;
  documentId: string;
  kind: string;
  period: string;
  format: string;
  lang: string;
  title: string;
  filename: string;
  size: number;
  sha256: string;
  windowFrom: string;
  windowTo: string;
  createdAt: string;
  generatedByName: string | null;
}

interface TechnologyRow {
  vendor: string;
  product: string;
  version: string | null;
  assets: number;
}

interface ReportSnapshot {
  project: ProjectEntity;
  workspace: WorkspaceEntity | null;
  ownerName: string | null;
  /** The accountable contact as printed on the summary card. */
  ownerProfile: {
    name: string;
    jobTitle: string | null;
    email: string | null;
    phone: string | null;
    organization: string | null;
  } | null;
  generatedByName: string;
  labels: ReportLabels;
  lang: ReportLang;
  now: Date;
  period: ReportPeriod;
  window: ReportWindow;
  assets: AssetEntity[];
  assessments: AssessmentsView;
  exposure: ExposureSummary;
  technologies: TechnologyRow[];
  techByAsset: Map<number, number>;
  /** Raw detected rows, so each asset can print its own technologies and gaps. */
  techRows: AssetTechnology[];
  services: ServiceEntity[];
  containers: ContainerEntity[];
  activity: {
    assetsCreated: number;
    technologiesDetected: number;
    findingsCreated: number;
    assessmentsTouched: number;
  };
}

/**
 * Builds the project's printable reports (PDF and DOCX) from one document model.
 *
 * Nothing is stored: a report is a deterministic rendering of the data at the
 * moment it is asked for, so an old download can never be mistaken for the
 * current state. Every figure comes from the same query the project tabs use,
 * and both formats are printed from the same sections, which is what keeps the
 * two files from disagreeing.
 */
@Injectable()
export class ProjectReportService {
  constructor(
    @InjectTenantRepository(ProjectEntity) private readonly projects: Repository<ProjectEntity>,
    @InjectRepository(ProjectEntity) private readonly projectRecords: Repository<ProjectEntity>,
    @InjectTenantRepository(AssetEntity) private readonly assets: Repository<AssetEntity>,
    @InjectTenantRepository(AssetTechEntity) private readonly techs: Repository<AssetTechEntity>,
    @InjectTenantRepository(AssetVulnEntity) private readonly findings: Repository<AssetVulnEntity>,
    @InjectTenantRepository(ServiceEntity) private readonly services: Repository<ServiceEntity>,
    @InjectTenantRepository(ContainerEntity) private readonly containers: Repository<ContainerEntity>,
    @InjectTenantRepository(ProjectOwnerEntity) private readonly owners: Repository<ProjectOwnerEntity>,
    @InjectTenantRepository(PersonEntity) private readonly people: Repository<PersonEntity>,
    @InjectTenantRepository(ReportExportEntity) private readonly exportRecords: Repository<ReportExportEntity>,
    @InjectRepository(WorkspaceEntity) private readonly workspaces: Repository<WorkspaceEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly assessments: ProjectAssessmentService,
    private readonly exposure: ExposureService,
    private readonly audit: AuditService,
  ) {}

  /** What the tab can offer, with every label and window resolved server-side. */
  async catalog(viewer: ScopeViewer, projectId: number, lang: ReportLang = 'en'): Promise<ReportCatalog> {
    const { project, snapshot } = await this.prepare(viewer, projectId, lang, 'daily');
    const labels = snapshot.labels;
    const summary = snapshot.assessments.summary;
    const today = snapshot.now;

    return {
      project: { id: project.id, key: project.key, name: project.name, status: project.status },
      kinds: REPORT_KINDS.map((kind) => ({
        value: kind,
        label: labels.kinds[kind].label,
        description: labels.kinds[kind].description,
        sections: labels.kinds[kind].sections,
      })),
      periods: REPORT_PERIODS.map((period) => {
        const window = resolveReportWindow(period, today);
        return {
          value: period,
          label: labels.periods[period],
          from: window.from.toISOString(),
          to: window.to.toISOString(),
        };
      }),
      formats: REPORT_FORMATS.map((format) => ({
        value: format,
        label: labels.formats[format],
        extension: REPORT_EXTENSIONS[format],
      })),
      languages: REPORT_LANGS.map((value) => ({ value, label: labels.languages[value] })),
      counts: {
        assets: snapshot.assets.length,
        activeAssets: snapshot.assets.filter((asset) => asset.status === AssetStatus.ACTIVE).length,
        suspendedAssets: snapshot.assets.filter((asset) => asset.status !== AssetStatus.ACTIVE).length,
        technologies: snapshot.technologies.length,
        findings: snapshot.exposure.findings.total,
        assessments: {
          total: summary.total,
          active: summary.active,
          expiringSoon: summary.expiringSoon,
          expiredAuthorization: summary.expiredAuthorization,
          coverageRate: summary.coverage.rate,
          coveredAssets: summary.coverage.coveredAssets,
          uncoveredAssets: summary.coverage.uncoveredAssets,
          totalAssets: summary.coverage.totalAssets,
        },
      },
      defaults: { kind: 'inventory_detail', period: 'weekly', format: 'pdf', lang: snapshot.lang },
      generatedAt: today.toISOString(),
    };
  }

  /** Renders one report and records the export in the audit trail. */
  async generate(
    viewer: ScopeViewer,
    projectId: number,
    request: ReportRequest,
    context: ReportActorContext = {},
  ): Promise<GeneratedReport> {
    this.assertRequest(request);
    const { project, snapshot } = await this.prepare(viewer, projectId, request.lang, request.period);
    const document = this.buildDocument(snapshot, request);
    const buffer = request.format === 'pdf'
      ? await renderReportPdf(document)
      : await renderReportDocx(document);

    const filename = `CVEM-${reportFileSlug(project.key)}-${request.kind}-${reportDateStamp(snapshot.now)}.${REPORT_EXTENSIONS[request.format]}`;

    // The archive is written before the response leaves: a report that cannot be
    // recorded must not quietly become an unrecorded document.
    const archived = await this.archive(project, viewer, request, {
      documentId: document.meta.id,
      title: document.meta.title,
      filename,
      mime: REPORT_CONTENT_TYPES[request.format],
      buffer,
      window: snapshot.window,
    });

    // The download response is a file, so the trail is the only record that this
    // exact combination left the platform.
    await this.audit.record({
      workspaceId: project.workspaceId,
      actorUserId: viewer.id,
      action: 'project.report.export',
      targetType: 'project',
      targetId: project.id,
      outcome: 'success',
      metadata: {
        exportId: archived.id,
        documentId: document.meta.id,
        kind: request.kind,
        period: request.period,
        format: request.format,
        lang: request.lang,
        filename,
        bytes: buffer.length,
        sha256: archived.sha256,
        windowFrom: snapshot.window.from.toISOString(),
        windowTo: snapshot.window.to.toISOString(),
      },
      ipAddress: context.ipAddress ?? null,
    });

    return { filename, contentType: REPORT_CONTENT_TYPES[request.format], buffer };
  }

  /**
   * Stores the issued document with the metadata that describes it. The bytes
   * are the archive: a later download reads this row, not a re-render, so what
   * was issued cannot change when the inventory moves on.
   */
  private async archive(
    project: ProjectEntity,
    viewer: ScopeViewer,
    request: ReportRequest,
    report: {
      documentId: string;
      title: string;
      filename: string;
      mime: string;
      buffer: Buffer;
      window: ReportWindow;
    },
  ): Promise<ReportExportEntity> {
    const row = this.exportRecords.create({
      workspaceId: project.workspaceId,
      projectId: project.id,
      documentId: report.documentId,
      kind: request.kind,
      period: request.period,
      format: request.format,
      lang: request.lang,
      title: report.title,
      filename: report.filename,
      mime: report.mime,
      size: report.buffer.length,
      sha256: createHash('sha256').update(report.buffer).digest('hex'),
      windowFrom: report.window.from,
      windowTo: report.window.to,
      generatedByUserId: viewer.id ?? null,
      data: report.buffer,
    });
    return this.exportRecords.save(row);
  }

  /** The issued documents of one project, newest first, without their bytes. */
  async exports(viewer: ScopeViewer, projectId: number): Promise<ReportExportView[]> {
    const project = await this.requireProject(viewer, projectId);
    const rows = await this.exportRecords.find({
      where: { projectId: project.id },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: MAX_EXPORTS,
    });
    const userIds = [...new Set(rows.map((row) => row.generatedByUserId).filter((id): id is number => id != null))];
    const users = userIds.length
      ? await this.users.find({ where: { id: In(userIds) } })
      : [];
    const names = new Map(users.map((user) => [user.id, user.displayName || user.username]));
    return rows.map((row) => ({
      id: row.id,
      documentId: row.documentId,
      kind: row.kind,
      period: row.period,
      format: row.format,
      lang: row.lang,
      title: row.title,
      filename: row.filename,
      size: row.size,
      sha256: row.sha256,
      windowFrom: row.windowFrom.toISOString(),
      windowTo: row.windowTo.toISOString(),
      createdAt: row.createdAt.toISOString(),
      generatedByName: (row.generatedByUserId != null && names.get(row.generatedByUserId)) || null,
    }));
  }

  /** One archived file, authorised against the project it belongs to. */
  async exportFile(
    viewer: ScopeViewer,
    projectId: number,
    exportId: number,
  ): Promise<{ filename: string; mime: string; size: number; data: Buffer }> {
    const project = await this.requireProject(viewer, projectId);
    const row = await this.exportRecords.findOne({ where: { id: exportId, projectId: project.id } });
    if (!row) throw new NotFoundException(`Report export ${exportId} not found`);
    return { filename: row.filename, mime: row.mime, size: row.size, data: row.data };
  }

  private assertRequest(request: ReportRequest): void {
    if (!REPORT_KINDS.includes(request.kind)) throw new BadRequestException(`Unknown report kind: ${request.kind}`);
    if (!REPORT_PERIODS.includes(request.period)) throw new BadRequestException(`Unknown period: ${request.period}`);
    if (!REPORT_FORMATS.includes(request.format)) throw new BadRequestException(`Unknown format: ${request.format}`);
    if (!REPORT_LANGS.includes(request.lang)) throw new BadRequestException(`Unknown language: ${request.lang}`);
  }

  /**
   * One project read plus one data read per source, all scoped to the project.
   * The catalog and the export share this so the tab's counters and the printed
   * document are computed from exactly the same rows.
   */
  private async prepare(
    viewer: ScopeViewer,
    projectId: number,
    lang: ReportLang,
    period: ReportPeriod,
  ): Promise<{ project: ProjectEntity; snapshot: ReportSnapshot }> {
    const project = await this.requireProject(viewer, projectId);
    const now = new Date();
    const window = resolveReportWindow(period, now);
    const labels = reportLabels(lang);

    const [assets, workspace, owner, actor, assessments, ownerLink] = await Promise.all([
      this.assets.find({ where: { projectId: project.id }, order: { name: 'ASC' } }),
      this.workspaces.findOne({ where: { id: project.workspaceId } }),
      project.ownerUserId ? this.users.findOne({ where: { id: project.ownerUserId } }) : Promise.resolve(null),
      this.users.findOne({ where: { id: viewer.id } }),
      this.assessments.list(viewer, project.id),
      this.owners.findOne({ where: { projectId: project.id }, order: { isPrimary: 'DESC', id: 'ASC' } }),
    ]);
    const ownerPerson = ownerLink
      ? await this.people.findOne({ where: { id: ownerLink.personId } })
      : null;

    const assetIds = assets.map((asset) => asset.id);
    const exposure = await this.exposure.summary(assetIds, project.workspaceId);

    const technologies: TechnologyRow[] = [];
    const techByAsset = new Map<number, number>();
    const techRows: AssetTechnology[] = [];
    let technologiesDetected = 0;
    let findingsCreated = 0;
    let services: ServiceEntity[] = [];
    let containers: ContainerEntity[] = [];

    if (assetIds.length) {
      const [footprint, perAsset, techDetail, techWindow, findingWindow] = await Promise.all([
        this.techs.createQueryBuilder('tech')
          .select('tech.vendor', 'vendor')
          .addSelect('tech.product', 'product')
          .addSelect('tech.version', 'version')
          .addSelect('COUNT(DISTINCT tech.asset_id)', 'assets')
          .where('tech.asset_id IN (:...assetIds)', { assetIds })
          .groupBy('tech.vendor')
          .addGroupBy('tech.product')
          .addGroupBy('tech.version')
          .getRawMany<{ vendor: string; product: string; version: string | null; assets: string }>(),
        this.techs.createQueryBuilder('tech')
          .select('tech.asset_id', 'assetId')
          .addSelect('COUNT(*)', 'count')
          .where('tech.asset_id IN (:...assetIds)', { assetIds })
          .groupBy('tech.asset_id')
          .getRawMany<{ assetId: number; count: string }>(),
        this.techs.find({
          where: { assetId: In(assetIds) },
          select: { id: true, assetId: true, vendor: true, product: true, version: true },
          order: { vendor: 'ASC', product: 'ASC' },
        }),
        this.techs.createQueryBuilder('tech')
          .where('tech.asset_id IN (:...assetIds)', { assetIds })
          .andWhere('tech.detected_at >= :from', { from: window.from })
          .andWhere('tech.detected_at <= :to', { to: window.to })
          .getCount(),
        this.findings.createQueryBuilder('finding')
          .where('finding.asset_id IN (:...assetIds)', { assetIds })
          .andWhere('finding.created_at >= :from', { from: window.from })
          .andWhere('finding.created_at <= :to', { to: window.to })
          .getCount(),
      ]);

      technologies.push(...footprint.map((row) => ({
        vendor: String(row.vendor ?? ''),
        product: String(row.product ?? ''),
        version: row.version == null ? null : String(row.version),
        assets: Number(row.assets),
      })).sort((a, b) => b.assets - a.assets || a.vendor.localeCompare(b.vendor) || a.product.localeCompare(b.product)));

      for (const row of perAsset) techByAsset.set(Number(row.assetId), Number(row.count));
      for (const row of techDetail) {
        techRows.push({
          assetId: Number(row.assetId),
          vendor: String(row.vendor ?? ''),
          product: String(row.product ?? ''),
          version: row.version == null ? null : String(row.version),
        });
      }
      technologiesDetected = techWindow;
      findingsCreated = findingWindow;

      const serviceIds = [...new Set(assets.map((asset) => asset.serviceId).filter((id): id is number => id != null))];
      if (serviceIds.length) {
        services = await this.services.find({ where: { id: In(serviceIds) } });
        const containerIds = [...new Set(services.map((service) => service.containerId))];
        if (containerIds.length) {
          containers = await this.containers.find({ where: { id: In(containerIds) } });
        }
      }
    }

    const assetsCreated = assets.filter((asset) => withinWindow(asset.createdAt, window)).length;
    const assessmentsTouched = assessments.items.filter((item) => (
      withinWindow(item.updatedAt, window) || withinWindow(item.createdAt, window)
    )).length;

    return {
      project,
      snapshot: {
        project,
        workspace,
        ownerName: owner ? (owner.displayName || owner.username) : null,
        ownerProfile: ownerPerson
          ? {
            name: ownerPerson.fullName,
            jobTitle: ownerPerson.jobTitle ?? null,
            email: ownerPerson.email ?? null,
            phone: ownerPerson.workPhone ?? ownerPerson.personalPhone ?? null,
            organization: ownerPerson.department ?? null,
          }
          : null,
        generatedByName: actor ? (actor.displayName || actor.username) : String(viewer.id),
        labels,
        lang,
        now,
        period,
        window,
        assets,
        assessments,
        exposure,
        technologies,
        techByAsset,
        techRows,
        services,
        containers,
        activity: { assetsCreated, technologiesDetected, findingsCreated, assessmentsTouched },
      },
    };
  }

  private async requireProject(viewer: ScopeViewer, projectId: number): Promise<ProjectEntity> {
    // The project row and the asset rows it groups do not always live in the same
    // schema: `projects` is written on the control plane, while assets follow the
    // department schema. A request that has no active department context (which is
    // what happens on the first request after a restart) still reads the control
    // tables, so the scoped lookup is tried first and the control row is the
    // fallback rather than a 404.
    const project = await this.projects.findOne({ where: { id: projectId } })
      ?? await this.projectRecords.findOne({ where: { id: projectId } });
    if (!project) throw new NotFoundException(`Project ${projectId} not found`);
    if (viewer.role !== 'admin' && (viewer.workspaceId == null || viewer.workspaceId !== project.workspaceId)) {
      throw new ForbiddenException('This project belongs to another department');
    }
    return project;
  }

  private buildDocument(snapshot: ReportSnapshot, request: ReportRequest): ReportDocument {
    const { labels, project, now } = snapshot;
    const kindLabels = labels.kinds[request.kind];
    const title = kindLabels.title;
    const window = snapshot.window;

    const meta: ReportMeta = {
      id: reportDocumentId(project.key, request.kind, now),
      lang: snapshot.lang,
      kind: request.kind,
      period: request.period,
      title,
      kindLabel: kindLabels.label,
      periodLabel: labels.periods[request.period],
      classification: labels.document.classification,
      project: {
        id: project.id,
        key: project.key,
        name: project.name,
        description: project.description,
        status: project.status,
        logoDataUrl: project.logoDataUrl ?? null,
      },
      departmentName: snapshot.workspace?.name ?? labels.document.notSet,
      department: {
        name: snapshot.workspace?.name ?? labels.document.notSet,
        logoDataUrl: snapshot.workspace?.logoDataUrl ?? null,
      },
      owner: snapshot.ownerProfile,
      ownerName: snapshot.ownerName,
      generatedAt: now,
      generatedByName: snapshot.generatedByName,
      window,
      declaration: {
        title: labels.declaration.title,
        body: labels.declaration.body,
        facts: [
          { label: labels.document.id, value: reportDocumentId(project.key, request.kind, now) },
          { label: labels.document.kind, value: kindLabels.label },
          { label: labels.document.project, value: `${project.name} (${project.key})` },
          { label: labels.document.department, value: snapshot.workspace?.name ?? labels.document.notSet },
          { label: labels.document.period, value: `${labels.periods[request.period]} (${reportRange(window.from, window.to)})` },
          { label: labels.document.generatedAt, value: reportMoment(now) },
          { label: labels.document.generatedBy, value: snapshot.generatedByName },
        ],
        signature: {
          labels: {
            preparedBy: labels.declaration.preparedBy,
            reviewedBy: labels.declaration.reviewedBy,
            date: labels.declaration.date,
            signature: labels.declaration.signature,
          },
          values: {
            preparedBy: snapshot.generatedByName,
            reviewedBy: snapshot.ownerName ?? labels.document.unassigned,
            date: reportDay(now),
          },
        },
      },
      contentsTitle: labels.contents,
    };

    const sections = request.kind === 'assessment_alert'
      ? this.assessmentSections(snapshot)
      : this.inventorySections(snapshot);

    // The cover carries four figures, taken from the same snapshot the sections
    // print, so a headline number can never disagree with the body.
    const activeAssets = snapshot.assets.filter((asset) => asset.status === AssetStatus.ACTIVE).length;
    const coverStats: ReportStat[] = request.kind === 'inventory_detail'
      ? [
        { label: labels.inventory.facts.assets, value: String(snapshot.assets.length), hint: labels.inventory.hints.assets },
        { label: labels.inventory.facts.active, value: String(activeAssets), hint: labels.inventory.hints.active },
        { label: labels.inventory.facts.suspended, value: String(snapshot.assets.length - activeAssets), hint: labels.inventory.hints.suspended },
        { label: labels.inventory.facts.findings, value: String(snapshot.exposure.findings.total), hint: labels.inventory.hints.findings, tone: 'hot' },
      ]
      : [
        { label: labels.assessment.facts.total, value: String(snapshot.assessments.summary.total), hint: '' },
        { label: labels.assessment.facts.active, value: String(snapshot.assessments.summary.active), hint: '' },
        { label: labels.assessment.facts.expiringSoon, value: String(snapshot.assessments.summary.expiringSoon), hint: '' },
        { label: labels.assessment.facts.expired, value: String(snapshot.assessments.summary.expiredAuthorization), hint: '', tone: 'hot' },
      ];

    meta.coverStats = coverStats;
    return { meta, sections };
  }

  // ---------------------------------------------------------------------------
  // Detailed asset inventory
  // ---------------------------------------------------------------------------

  private inventorySections(snapshot: ReportSnapshot): ReportSection[] {
    const { labels, exposure, project } = snapshot;
    const list = labels.kinds.inventory_detail.sections;
    const I = labels.inventory;
    const W = labels.words;
    const notSet = labels.document.notSet;
    const active = snapshot.assets.filter((asset) => asset.status === AssetStatus.ACTIVE);
    const suspended = snapshot.assets.filter((asset) => asset.status !== AssetStatus.ACTIVE);
    const coveredIds = this.coveredAssetIds(snapshot.assessments);
    // The asset record's vendor/product columns are optional metadata and are
    // empty on most imported assets, so counting them alone printed "0" beside a
    // non-empty technology footprint. Both sources are unioned, keyed
    // case-insensitively, because they describe the same vendor.
    const vendorKeys = new Set<string>();
    const productKeys = new Set<string>();
    for (const asset of snapshot.assets) {
      if (asset.vendor?.trim()) vendorKeys.add(asset.vendor.trim().toLowerCase());
      if (asset.product?.trim()) productKeys.add(asset.product.trim().toLowerCase());
    }
    for (const row of snapshot.technologies) {
      if (row.vendor.trim()) vendorKeys.add(row.vendor.trim().toLowerCase());
      if (row.product.trim()) productKeys.add(row.product.trim().toLowerCase());
    }

    const sections: ReportSection[] = [];
    const push = (title: string, blocks: ReportBlock[]) => {
      sections.push({ number: sections.length + 1, title, blocks });
    };

    push(list[0], [
      ...(snapshot.assets.length
        ? []
        : [{ type: 'callout' as const, tone: 'warning' as const, title: I.facts.noAssetsTitle, detail: I.facts.noAssetsBody }]),
      { type: 'subheading', text: I.projectCard },
      ...(project.logoDataUrl
        ? [{ type: 'image' as const, dataUrl: project.logoDataUrl, alt: project.name, widthMm: 26 }]
        : []),
      {
        type: 'facts',
        items: [
          { label: labels.document.project, value: `${project.name} (${project.key})` },
          { label: labels.document.projectStatus, value: this.projectStatusLabel(labels, project.status) },
          { label: labels.document.owner, value: snapshot.ownerProfile?.name ?? snapshot.ownerName ?? labels.document.unassigned },
          { label: I.ownerJobTitle, value: reportCell(snapshot.ownerProfile?.jobTitle, notSet) },
          { label: I.ownerEmail, value: reportCell(snapshot.ownerProfile?.email, notSet) },
          { label: I.ownerPhone, value: reportCell(snapshot.ownerProfile?.phone, notSet) },
          { label: I.ownerOrganization, value: reportCell(snapshot.ownerProfile?.organization, notSet) },
        ],
      },
      { type: 'stats', items: [
        { label: I.facts.assets, value: String(snapshot.assets.length), hint: I.hints.assets },
        { label: I.facts.active, value: String(active.length), hint: I.hints.active },
        { label: I.facts.suspended, value: String(suspended.length), hint: I.hints.suspended },
        { label: I.facts.vendors, value: String(vendorKeys.size), hint: I.hints.vendors },
        { label: I.facts.products, value: String(productKeys.size), hint: I.hints.products },
        { label: I.facts.technologies, value: String(snapshot.technologies.length), hint: I.hints.technologies },
        { label: I.facts.findings, value: String(exposure.findings.total), hint: I.hints.findings, tone: 'hot' },
        { label: W.confirmed, value: String(exposure.findings.confirmed), hint: I.hints.confirmed },
        { label: W.possible, value: String(exposure.findings.possible), hint: I.hints.possible },
        { label: W.coverageRate, value: reportPercent(coveredIds.size, snapshot.assets.length), hint: I.hints.coverageHint },
        { label: W.riskScore, value: `${exposure.exposureScore} / 1000`, hint: I.hints.exposure, tone: 'accent' },
      ] },
      {
        type: 'paragraph',
        text: I.methodologyLines[0],
      },
    ]);

    push(list[1], this.registerBlocks(snapshot, notSet));

    const footprintRows = snapshot.technologies.map((row) => [
      reportCell(row.vendor, notSet),
      reportCell(row.product, notSet),
      this.stackLabel(labels, classifyStack(row.vendor, row.product)),
      reportCell(row.version, notSet),
      String(row.assets),
    ]);
    push(list[2], [
      ...(footprintRows.length
        ? [{
          type: 'table' as const,
          columns: [W.vendor, W.product, I.columns.stack, W.version, W.assetCount],
          rows: footprintRows.slice(0, MAX_TABLE_ROWS),
        }]
        : [{ type: 'paragraph' as const, text: W.noData, muted: true }]),
      ...(footprintRows.length > MAX_TABLE_ROWS
        ? [{
          type: 'paragraph' as const,
          muted: true,
          text: fill(labels.truncatedNote, { max: MAX_TABLE_ROWS, total: footprintRows.length }),
        }]
        : []),
    ]);

    const ungrouped = snapshot.assets.filter((asset) => asset.serviceId == null);
    push(list[3], this.technologyBlocks(snapshot));

    push(list[4], [
      {
        type: 'facts',
        items: [
          { label: I.facts.containers, value: String(snapshot.containers.length) },
          { label: I.facts.services, value: String(snapshot.services.length) },
          { label: I.facts.ungrouped, value: String(ungrouped.length) },
        ],
      },
      ...(snapshot.services.length
        ? [{
          type: 'table' as const,
          columns: [I.columns.container, I.columns.service, W.assets],
          rows: this.serviceRows(snapshot, notSet),
        }]
        : [{ type: 'paragraph' as const, text: W.noData, muted: true }]),
      ...(ungrouped.length
        ? [
          {
            type: 'paragraph' as const,
            text: `${I.facts.ungrouped}: ${ungrouped.length}`,
          },
          {
            type: 'list' as const,
            items: ungrouped.slice(0, MAX_NAME_LIST).map((asset) => asset.name),
          },
        ]
        : []),
    ]);

    // One page per asset with the detected stack, so an inventory printed for a
    // customer reads as a set of records instead of a wall of rows.

    push(list[5], this.findingBlocks(snapshot));

    push(list[6], [
      {
        type: 'paragraph',
        text: `${reportRange(snapshot.window.from, snapshot.window.to)} (${labels.periods[snapshot.period]})`,
        muted: true,
      },
      {
        type: 'facts',
        items: [
          { label: I.facts.assetsCreated, value: String(snapshot.activity.assetsCreated) },
          { label: I.facts.technologiesDetected, value: String(snapshot.activity.technologiesDetected) },
          { label: I.facts.findingsCreated, value: String(snapshot.activity.findingsCreated) },
          { label: I.facts.assessmentsTouched, value: String(snapshot.activity.assessmentsTouched) },
        ],
      },
      { type: 'paragraph', text: I.methodologyLines[0], muted: true },
    ]);

    const missingTechnology = snapshot.assets.filter((asset) => !(snapshot.techByAsset.get(asset.id) ?? 0));
    const outsideAssessment = snapshot.assets.filter((asset) => !coveredIds.has(asset.id));
    push(list[7], [
      {
        type: 'facts',
        items: [
          { label: I.facts.missingUrl, value: String(snapshot.assets.filter((asset) => !asset.url).length) },
          {
            label: I.facts.missingHosting,
            value: String(snapshot.assets.filter((asset) => !asset.url && !asset.ipAddress).length),
          },
          { label: I.facts.missingVendor, value: String(snapshot.assets.filter((asset) => !asset.vendor).length) },
          { label: I.facts.missingVersion, value: String(snapshot.assets.filter((asset) => !asset.version).length) },
          { label: I.facts.withoutTechnology, value: String(missingTechnology.length) },
          { label: I.facts.outsideAssessment, value: String(outsideAssessment.length) },
        ],
      },
      ...(missingTechnology.length
        ? [
          { type: 'subheading' as const, text: I.facts.withoutTechnology },
          {
            type: 'list' as const,
            items: missingTechnology.slice(0, MAX_NAME_LIST).map((asset) => asset.name),
          },
          ...(missingTechnology.length > MAX_NAME_LIST
            ? [{
              type: 'paragraph' as const,
              muted: true,
              text: fill(labels.truncatedNote, { max: MAX_NAME_LIST, total: missingTechnology.length }),
            }]
            : []),
        ]
        : [{ type: 'paragraph' as const, text: W.none, muted: true }]),
    ]);

    push(list[8], [
      { type: 'list', items: I.methodologyLines },
    ]);

    return sections;
  }

  private registerBlocks(
    snapshot: ReportSnapshot,
    notSet: string,
  ): ReportBlock[] {
    const { labels } = snapshot;
    const W = labels.words;
    if (!snapshot.assets.length) {
      return [{ type: 'paragraph', text: labels.inventory.facts.noAssetsBody, muted: true }];
    }
    const coveredIds = this.coveredAssetIds(snapshot.assessments);
    const findingsByAsset = new Map(
      snapshot.exposure.assetSeverity.map((row) => [row.assetId, row]),
    );
    const rows = snapshot.assets.map((asset) => {
      const counts = findingsByAsset.get(asset.id);
      const confirmed = counts?.confirmed ?? 0;
      const possible = Math.max(0, (counts?.total ?? 0) - confirmed);
      return [
        asset.name,
        this.criticalityLabel(snapshot.labels, asset.criticality),
        String(snapshot.techByAsset.get(asset.id) ?? 0),
        String(confirmed),
        String(possible),
        coveredIds.has(asset.id) ? W.yes : W.no,
      ];
    });
    const blocks: ReportBlock[] = [{
      type: 'table',
      columns: [W.asset, W.criticality, W.technologies, W.confirmed, W.possible, W.covered],
      rows: rows.slice(0, MAX_TABLE_ROWS),
    }];
    if (rows.length > MAX_TABLE_ROWS) {
      blocks.push({
        type: 'paragraph',
        muted: true,
        text: fill(labels.truncatedNote, { max: MAX_TABLE_ROWS, total: rows.length }),
      });
    }
    return blocks;
  }

  private serviceRows(snapshot: ReportSnapshot, notSet: string): string[][] {
    const { labels } = snapshot;
    const containerNames = new Map(snapshot.containers.map((row) => [row.id, row.name]));
    const counts = new Map<number, number>();
    for (const asset of snapshot.assets) {
      if (asset.serviceId == null) continue;
      counts.set(asset.serviceId, (counts.get(asset.serviceId) ?? 0) + 1);
    }
    return snapshot.services
      .map((service) => [
        reportCell(containerNames.get(service.containerId), notSet),
        service.name,
        String(counts.get(service.id) ?? 0),
      ])
      .sort((left, right) => left[0].localeCompare(right[0]) || left[1].localeCompare(right[1]));
  }

  private findingBlocks(snapshot: ReportSnapshot): ReportBlock[] {
    const { labels, exposure } = snapshot;
    const W = labels.words;
    const severityRows: string[][] = [
      [W.severityCritical, String(exposure.findings.bySeverity.critical)],
      [W.severityHigh, String(exposure.findings.bySeverity.high)],
      [W.severityMedium, String(exposure.findings.bySeverity.medium)],
      [W.severityLow, String(exposure.findings.bySeverity.low)],
      [W.severityNone, String(exposure.findings.bySeverity.none)],
    ];
    const topRows = exposure.topVulnerabilities
      .slice(0, 20)
      .map((row) => [
        row.cveId,
        this.severityLabel(labels, row.severity),
        row.cvssScore == null ? labels.document.notSet : row.cvssScore.toFixed(1),
        String(row.findings),
      ]);

    return [
      {
        type: 'facts',
        items: [
          { label: W.openFindings, value: String(exposure.findings.total) },
          { label: W.confirmed, value: String(exposure.findings.confirmed) },
          { label: W.possible, value: String(exposure.findings.possible) },
          { label: W.riskScore, value: `${exposure.exposureScore} / 1000` },
        ],
      },
      {
        type: 'table',
        columns: [W.severity, W.findingCount],
        rows: severityRows,
      },
      ...(topRows.length
        ? [
          { type: 'subheading' as const, text: W.worstVulnerabilities },
          {
            type: 'table' as const,
            columns: [W.cves, W.severity, 'CVSS', W.findingCount],
            rows: topRows,
            ltrColumns: [0, 2],
          },
        ]
        : [{ type: 'paragraph' as const, text: W.noData, muted: true }]),
      { type: 'paragraph', text: labels.severityNote, muted: true },
    ];
  }

  // ---------------------------------------------------------------------------
  // Assessment authorization alert
  // ---------------------------------------------------------------------------

  private assessmentSections(snapshot: ReportSnapshot): ReportSection[] {
    const { labels, assessments } = snapshot;
    const list = labels.kinds.assessment_alert.sections;
    const A = labels.assessment;
    const W = labels.words;
    const summary = assessments.summary;
    const items = assessments.items;

    const expired = items.filter((item) => item.expiredAuthorization);
    const expiring = items.filter((item) => item.expiringSoon && !item.expiredAuthorization);
    const unsanctioned = items.filter((item) => this.authorizationGaps(item).length > 0);
    const coveredIds = this.coveredAssetIds(assessments);
    const uncovered = snapshot.assets.filter((asset) => !coveredIds.has(asset.id));

    const callout = this.summaryCallout(snapshot, expired.length, expiring.length, unsanctioned.length, uncovered.length);

    const sections: ReportSection[] = [];
    const push = (title: string, blocks: ReportBlock[]) => {
      sections.push({ number: sections.length + 1, title, blocks });
    };

    push(list[0], [
      callout,
      {
        type: 'facts',
        items: [
          { label: A.facts.total, value: String(summary.total) },
          { label: A.facts.active, value: String(summary.active) },
          { label: A.facts.expiringSoon, value: String(summary.expiringSoon) },
          { label: A.facts.expired, value: String(summary.expiredAuthorization) },
          { label: A.facts.planned, value: String(summary.planned) },
          { label: A.facts.coveredAssets, value: String(summary.coverage.coveredAssets) },
          { label: A.facts.uncoveredAssets, value: String(summary.coverage.uncoveredAssets) },
          { label: A.facts.coverageRate, value: `${summary.coverage.rate}%` },
        ],
      },
      {
        type: 'paragraph',
        text: `${labels.document.window}: ${reportRange(snapshot.window.from, snapshot.window.to)} (${labels.periods[snapshot.period]})`,
        muted: true,
      },
    ]);

    const needing = [...new Map([...expired, ...expiring, ...unsanctioned].map((item) => [item.id, item])).values()];
    const detailBlocks: ReportBlock[] = [];
    if (!items.length) {
      detailBlocks.push({ type: 'paragraph', text: A.noEngagements, muted: true });
    } else if (!needing.length) {
      detailBlocks.push({ type: 'callout', tone: 'info', title: A.callout.clearTitle, detail: A.callout.clearDetail });
    }
    for (const item of needing.slice(0, MAX_DETAIL_BLOCKS)) {
      detailBlocks.push(
        { type: 'subheading', text: item.name },
        {
          type: 'facts',
          items: [
            { label: A.columns.kind, value: this.assessmentKindLabel(labels, item.kind) },
            { label: A.columns.status, value: this.assessmentStatusLabel(labels, item.status) },
            { label: A.columns.window, value: this.assessmentWindow(labels, item.validFrom, item.validTo) },
            { label: A.columns.windowState, value: this.windowStateLabel(labels, item.windowState) },
            { label: A.columns.authorization, value: item.authorizationRef ?? labels.document.notSet },
            { label: A.columns.authorizedBy, value: item.authorizedBy ?? labels.document.notSet },
            { label: A.columns.assets, value: String(item.assetCount) },
          ],
        },
        { type: 'paragraph', text: this.assessmentAction(snapshot, item) },
      );
    }
    if (needing.length > MAX_DETAIL_BLOCKS) {
      detailBlocks.push({
        type: 'paragraph',
        muted: true,
        text: fill(labels.truncatedNote, { max: MAX_DETAIL_BLOCKS, total: needing.length }),
      });
    }
    detailBlocks.push(
      { type: 'subheading', text: A.recordTitle },
      {
        type: 'table',
        columns: [A.columns.assessment, A.columns.kind, A.columns.status, A.columns.window, A.columns.assets],
        rows: items.slice(0, MAX_TABLE_ROWS).map((item) => [
          item.name,
          this.assessmentKindLabel(labels, item.kind),
          this.assessmentStatusLabel(labels, item.status),
          this.assessmentWindow(labels, item.validFrom, item.validTo),
          String(item.assetCount),
        ]),
      },
    );
    push(list[1], detailBlocks);

    const openByAsset = new Map(snapshot.exposure.assetSeverity.map((row) => [row.assetId, row.total]));
    push(list[2], [
      {
        type: 'facts',
        items: [
          { label: A.facts.coveredAssets, value: String(summary.coverage.coveredAssets) },
          { label: A.facts.uncoveredAssets, value: String(summary.coverage.uncoveredAssets) },
          { label: A.facts.coverageRate, value: `${summary.coverage.rate}%` },
          { label: W.assets, value: String(snapshot.assets.length) },
        ],
      },
      ...(snapshot.assets.length
        ? [{
          type: 'table' as const,
          columns: [W.asset, W.criticality, W.status, W.product, W.version, W.technology, W.covered, W.openFindings],
          rows: snapshot.assets.slice(0, MAX_TABLE_ROWS).map((asset) => [
            asset.name,
            this.criticalityLabel(labels, asset.criticality),
            asset.status === AssetStatus.ACTIVE ? W.statusActive : W.statusSuspended,
            reportCell(asset.product, labels.document.notSet),
            reportCell(asset.version, labels.document.notSet),
            String(snapshot.techByAsset.get(asset.id) ?? 0),
            coveredIds.has(asset.id) ? W.yes : W.no,
            String(openByAsset.get(asset.id) ?? 0),
          ]),
        }]
        : [{ type: 'paragraph' as const, text: A.emptyScope, muted: true }]),
    ]);

    push(list[3], this.technologyBlocks(snapshot));

    push(list[4], [
      {
        type: 'facts',
        items: [
          { label: A.facts.confirmedFindings, value: String(snapshot.exposure.findings.confirmed) },
          { label: A.facts.possibleFindings, value: String(snapshot.exposure.findings.possible) },
          { label: W.openFindings, value: String(snapshot.exposure.findings.total) },
          { label: W.riskScore, value: `${snapshot.exposure.exposureScore} / 1000` },
        ],
      },
      {
        type: 'table',
        columns: [W.asset, W.criticality, W.findingCount],
        rows: snapshot.exposure.topAssets.slice(0, 15).map((row) => [
          row.name,
          this.criticalityLabel(labels, row.criticality),
          String(row.findings),
        ]),
      },
      ...(snapshot.exposure.topVulnerabilities.length
        ? [
          { type: 'subheading' as const, text: W.worstVulnerabilities },
          {
            type: 'table' as const,
            columns: [W.cves, W.severity, 'CVSS', W.findingCount],
            rows: snapshot.exposure.topVulnerabilities.slice(0, 10).map((row) => [
              row.cveId,
              this.severityLabel(labels, row.severity),
              row.cvssScore == null ? labels.document.notSet : row.cvssScore.toFixed(1),
              String(row.findings),
            ]),
            ltrColumns: [0, 2],
          },
        ]
        : []),
      { type: 'paragraph', text: labels.severityNote, muted: true },
    ]);

    const actions = this.requiredActions(snapshot, expired, expiring, unsanctioned, uncovered);
    push(list[5], [
      ...(actions.length
        ? [{ type: 'list' as const, items: actions }]
        : [{ type: 'callout' as const, tone: 'info' as const, title: A.callout.clearTitle, detail: A.callout.clearDetail }]),
      { type: 'paragraph', text: A.actionLines.archive, muted: true },
    ]);

    push(list[6], [{ type: 'list', items: A.methodologyLines }]);

    return sections;
  }

  /**
   * Every asset with the technologies recorded against it and the versions the
   * detector reported, because a version gap is what makes the rest of the
   * report actionable: an asset whose product has no version cannot be matched
   * against advisories, so its exposure shows as possible rather than confirmed.
   *
   * One block per asset, bounded, with the count stated when the list is cut.
   */
  private technologyBlocks(snapshot: ReportSnapshot): ReportBlock[] {
    const { labels, assets, techRows } = snapshot;
    const A = labels.assessment;
    const W = labels.words;
    const separator = labels.locale === 'ar' ? '، ' : ', ';
    const byAsset = groupTechnologiesByAsset(techRows);
    const withTech = assets.filter((asset) => (byAsset.get(asset.id)?.length ?? 0) > 0).length;
    const missing = techRows.filter((row) => !hasVersion(row.version)).length;

    const blocks: ReportBlock[] = [
      { type: 'paragraph', text: A.technologyIntro },
      {
        type: 'facts',
        items: [
          { label: A.technologyFacts.assetsWithTechnology, value: String(withTech) },
          { label: A.technologyFacts.assetsWithoutTechnology, value: String(assets.length - withTech) },
          { label: A.technologyFacts.technologies, value: String(techRows.length) },
          { label: A.technologyFacts.missingVersion, value: String(missing) },
          { label: A.technologyFacts.versionRate, value: reportPercent(techRows.length - missing, techRows.length) },
        ],
      },
    ];

    if (!assets.length) {
      blocks.push({ type: 'paragraph', text: A.emptyScope, muted: true });
      return blocks;
    }

    for (const asset of assets.slice(0, MAX_DETAIL_BLOCKS)) {
      const rows = byAsset.get(asset.id) ?? [];
      const rowGaps = rows.filter((row) => !hasVersion(row.version));
      const gapNames = gapProductNames(rows);
      // Every asset owns a page: a record that runs into the next one is the
      // reason the section read as a wall of rows.
      blocks.push(
        { type: 'page-break' },
        { type: 'subheading', text: asset.name },
        {
          type: 'facts',
          items: [
            { label: W.host, value: reportCell(asset.url || asset.ipAddress, labels.document.notSet) },
            { label: W.criticality, value: this.criticalityLabel(labels, asset.criticality) },
            { label: W.status, value: asset.status === AssetStatus.ACTIVE ? W.statusActive : W.statusSuspended },
            { label: W.technologies, value: String(rows.length) },
            { label: A.technologyFacts.missingVersion, value: String(rowGaps.length) },
          ],
        },
      );

      if (!rows.length) {
        blocks.push({ type: 'paragraph', text: A.technologyNone, muted: true });
        continue;
      }

      const printed = rows.slice(0, MAX_ASSET_TECH_ROWS);
      blocks.push({
        type: 'table',
        columns: [W.vendor, W.product, W.version],
        rows: printed.map((row) => [
          reportCell(row.vendor, labels.document.notSet),
          reportCell(row.product, labels.document.notSet),
          reportCell(row.version, labels.document.notSet),
        ]),
        // A row without a version is banded in red; the cell still prints
        // "Not set", so the gap is readable without colour.
        flaggedRows: printed
          .map((row, index) => (hasVersion(row.version) ? -1 : index))
          .filter((index) => index >= 0),
      });
      if (rows.length > MAX_ASSET_TECH_ROWS) {
        blocks.push({
          type: 'paragraph',
          muted: true,
          text: fill(labels.truncatedNote, { max: MAX_ASSET_TECH_ROWS, total: rows.length }),
        });
      }

      blocks.push({
        type: 'paragraph',
        muted: rowGaps.length === 0,
        text: rowGaps.length
          ? fill(A.versionMissing, {
            count: rowGaps.length,
            names: gapNames.slice(0, MAX_NAME_LIST).join(separator),
          })
          : A.versionComplete,
      });
    }

    if (assets.length > MAX_DETAIL_BLOCKS) {
      blocks.push({
        type: 'paragraph',
        muted: true,
        text: fill(A.assetsTruncated, { max: MAX_DETAIL_BLOCKS, total: assets.length }),
      });
    }

    return blocks;
  }

  private summaryCallout(
    snapshot: ReportSnapshot,
    expired: number,
    expiring: number,
    unsanctioned: number,
    uncovered: number,
  ): ReportBlock {
    const A = snapshot.labels.assessment;
    if (expired > 0) {
      return {
        type: 'callout',
        tone: 'critical',
        title: A.callout.expiredTitle,
        detail: fill(A.callout.expiredDetail, { count: expired }),
      };
    }
    if (expiring > 0) {
      return {
        type: 'callout',
        tone: 'warning',
        title: A.callout.expiringTitle,
        detail: fill(A.callout.expiringDetail, { count: expiring }),
      };
    }
    if (unsanctioned > 0) {
      return {
        type: 'callout',
        tone: 'warning',
        title: A.callout.unsanctionedTitle,
        detail: fill(A.callout.unsanctionedDetail, { count: unsanctioned }),
      };
    }
    if (uncovered > 0) {
      return {
        type: 'callout',
        tone: 'info',
        title: A.callout.coverageTitle,
        detail: fill(A.callout.coverageDetail, { count: uncovered, total: snapshot.assets.length }),
      };
    }
    return { type: 'callout', tone: 'info', title: A.callout.clearTitle, detail: A.callout.clearDetail };
  }

  private requiredActions(
    snapshot: ReportSnapshot,
    expired: AssessmentView[],
    expiring: AssessmentView[],
    unsanctioned: AssessmentView[],
    uncovered: AssetEntity[],
  ): string[] {
    const { labels } = snapshot;
    const A = labels.assessment;
    const lines: string[] = [];
    const separator = labels.locale === 'ar' ? '، ' : ', ';

    if (!snapshot.assessments.items.length) return [A.actionLines.noAssessments];

    for (const item of expired) {
      lines.push(fill(A.actionLines.expired, {
        name: item.name,
        date: reportDay(item.validTo),
        status: this.assessmentStatusLabel(labels, item.status).toLowerCase(),
      }));
    }
    for (const item of expiring) {
      lines.push(fill(A.actionLines.expiring, { name: item.name, date: reportDay(item.validTo) }));
    }
    for (const item of unsanctioned) {
      if (expired.includes(item) || expiring.includes(item)) continue;
      lines.push(fill(A.actionLines.unsanctioned, {
        name: item.name,
        gaps: this.authorizationGaps(item).join(separator),
      }));
    }
    if (uncovered.length) {
      lines.push(fill(A.actionLines.uncovered, {
        count: uncovered.length,
        names: uncovered.slice(0, MAX_NAME_LIST).map((asset) => asset.name).join(separator),
      }));
    }
    if (!lines.length) lines.push(A.actionLines.confirmWindow);
    return lines;
  }

  /** The paperwork an engagement past `planned` is missing, named field by field. */
  private authorizationGaps(item: AssessmentView): string[] {
    if (!(ASSESSMENT_AUTHORIZATION_STATUSES as readonly string[]).includes(item.status)) return [];
    const gaps: string[] = [];
    if (!item.assetCount) gaps.push('assets');
    if (!item.authorizationRef) gaps.push('authorizationRef');
    if (!item.authorizedBy) gaps.push('authorizedBy');
    if (!item.validFrom || !item.validTo) gaps.push('window');
    return gaps;
  }

  private assessmentAction(snapshot: ReportSnapshot, item: AssessmentView): string {
    const { labels } = snapshot;
    const A = labels.assessment;
    const separator = labels.locale === 'ar' ? '، ' : ', ';
    if (item.expiredAuthorization) {
      return fill(A.actionLines.expired, {
        name: item.name,
        date: reportDay(item.validTo),
        status: this.assessmentStatusLabel(labels, item.status).toLowerCase(),
      });
    }
    if (item.expiringSoon) {
      return fill(A.actionLines.expiring, { name: item.name, date: reportDay(item.validTo) });
    }
    return fill(A.actionLines.unsanctioned, {
      name: item.name,
      gaps: this.authorizationGaps(item).join(separator),
    });
  }

  // ---------------------------------------------------------------------------
  // Shared value formatting
  // ---------------------------------------------------------------------------

  private coveredAssetIds(assessments: AssessmentsView): Set<number> {
    const covered = new Set<number>();
    for (const item of assessments.items) {
      if (item.status === 'cancelled') continue;
      for (const asset of item.assets) covered.add(asset.id);
    }
    return covered;
  }

  private stackLabel(labels: ReportLabels, stack: TechStack): string {
    const stacks = labels.inventory.stacks;
    return stacks[stack] ?? stacks.other;
  }

  private projectStatusLabel(labels: ReportLabels, status: string): string {
    return status === 'active'
      ? labels.inventory.projectStatusActive
      : labels.inventory.projectStatusArchived;
  }

  private criticalityLabel(labels: ReportLabels, value: string | null | undefined): string {    switch (String(value ?? '').toLowerCase()) {
      case 'critical': return labels.words.criticalityCritical;
      case 'high': return labels.words.criticalityHigh;
      case 'low': return labels.words.criticalityLow;
      case 'medium': return labels.words.criticalityMedium;
      default: return reportCell(value, labels.document.notSet);
    }
  }

  private severityLabel(labels: ReportLabels, value: string | null | undefined): string {
    switch (String(value ?? '').toLowerCase()) {
      case 'critical': return labels.words.severityCritical;
      case 'high': return labels.words.severityHigh;
      case 'medium': return labels.words.severityMedium;
      case 'low': return labels.words.severityLow;
      default: return labels.words.severityNone;
    }
  }

  private assessmentKindLabel(labels: ReportLabels, kind: AssessmentKind | string): string {
    return labels.assessmentKinds[kind as AssessmentKind] ?? String(kind);
  }

  private assessmentStatusLabel(labels: ReportLabels, status: AssessmentStatus | string): string {
    switch (status) {
      case 'planned': return labels.words.assessmentStatusPlanned;
      case 'authorized': return labels.words.assessmentStatusAuthorized;
      case 'in_progress': return labels.words.assessmentStatusInProgress;
      case 'completed': return labels.words.assessmentStatusCompleted;
      case 'cancelled': return labels.words.assessmentStatusCancelled;
      default: return String(status);
    }
  }

  private windowStateLabel(labels: ReportLabels, state: AssessmentWindowState): string {
    switch (state) {
      case 'unscheduled': return labels.words.assessmentWindowUnscheduled;
      case 'upcoming': return labels.words.assessmentWindowUpcoming;
      case 'open': return labels.words.assessmentWindowOpen;
      case 'closed': return labels.words.assessmentWindowClosed;
      default: return String(state);
    }
  }

  private assessmentWindow(
    labels: ReportLabels,
    from: Date | null,
    to: Date | null,
  ): string {
    if (!from && !to) return labels.document.notSet;
    const left = from ? reportDay(from) : labels.document.notSet;
    const right = to ? reportDay(to) : labels.document.notSet;
    return reportLtr(`${left} - ${right}`);
  }
}
