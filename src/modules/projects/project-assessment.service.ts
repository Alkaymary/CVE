import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import {
  ASSESSMENT_AUTHORIZATION_STATUSES,
  ASSESSMENT_KINDS,
  ASSESSMENT_STATUSES,
  AssessmentKind,
  AssessmentStatus,
  AssessmentWindowState,
  ProjectAssessmentAssessorEntity,
  ProjectAssessmentAssetEntity,
  ProjectAssessmentEntity,
} from '../../core/entities/project-assessment.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { AuditService } from '../audit/audit.service';
import { MembershipsService } from '../auth/memberships.service';
import { ScopeViewer } from '../auth/user-scope.service';
import { CreateAssessmentDto, UpdateAssessmentDto } from './dto/assessment.dto';

/** Seven days ahead, matching the "expiring this week" bucket in the tab. */
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The lifecycle is explicit because an assessment is evidence. Work moves
 * forward through authorization into execution, and a finished or cancelled
 * engagement stays finished: correcting history means a new record, not a
 * quiet edit of the old one.
 */
const ASSESSMENT_TRANSITIONS: Record<AssessmentStatus, AssessmentStatus[]> = {
  planned: ['authorized', 'cancelled'],
  authorized: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

/** Only an engagement that never ran, or was dropped, may leave the ledger. */
const ASSESSMENT_DELETABLE_STATUSES: ReadonlyArray<string> = ['planned', 'cancelled'];

export interface AssessmentSummary {
  total: number;
  /** Engagements that may test right now: authorized or running inside the window. */
  active: number;
  /** Sanctioned engagements, whether or not their window is open. */
  authorized: number;
  inProgress: number;
  planned: number;
  completed: number;
  cancelled: number;
  /** Active engagements whose window closes within seven days. */
  expiringSoon: number;
  /** Sanctioned and running, but past the end of the window: a compliance flag. */
  expiredAuthorization: number;
  coverage: {
    totalAssets: number;
    coveredAssets: number;
    uncoveredAssets: number;
    /** Covered as a share of the project's assets, 0-100. */
    rate: number;
  };
  byStatus: Record<string, number>;
  byKind: Record<string, number>;
}

export interface AssessmentView {
  id: number;
  projectId: number;
  name: string;
  kind: AssessmentKind;
  status: AssessmentStatus;
  authorizationRef: string | null;
  authorizedBy: string | null;
  validFrom: Date | null;
  validTo: Date | null;
  notes: string | null;
  createdByUserId: number | null;
  createdAt: Date;
  updatedAt: Date;
  /** Derived from the window on read; never stored. */
  windowState: AssessmentWindowState;
  /** Sanctioned or running, and inside an open window. */
  authorizationActive: boolean;
  /** Authorization closes within seven days. */
  expiringSoon: boolean;
  /** Sanctioned or running past the end of the window. */
  expiredAuthorization: boolean;
  assets: Array<{ id: number; name: string }>;
  assetCount: number;
  /** The accounts delivering the engagement; empty means nobody assigned yet. */
  assessors: Array<{ id: number; name: string }>;
}

export interface AssessmentsView {
  items: AssessmentView[];
  summary: AssessmentSummary;
  /** Scope picker and coverage denominators, supplied by the server. */
  options: {
    assets: Array<{ id: number; name: string }>;
    /** Active accounts of this department, the only valid assessors. */
    assessors: Array<{ id: number; name: string }>;
  };
}

/**
 * Assessment scope and authorization for one project. Deliberately not a
 * results store: findings stay in the exposure layer, so this service answers
 * "what are we allowed to test, and until when", never "how many CVEs".
 */
@Injectable()
export class ProjectAssessmentService {
  constructor(
    @InjectTenantRepository(ProjectAssessmentEntity)
    private readonly assessments: Repository<ProjectAssessmentEntity>,
    @InjectTenantRepository(ProjectAssessmentAssetEntity)
    private readonly links: Repository<ProjectAssessmentAssetEntity>,
    @InjectTenantRepository(ProjectAssessmentAssessorEntity)
    private readonly assessorLinks: Repository<ProjectAssessmentAssessorEntity>,
    @InjectTenantRepository(ProjectEntity) private readonly projects: Repository<ProjectEntity>,
    @InjectRepository(ProjectEntity) private readonly projectRecords: Repository<ProjectEntity>,
    @InjectTenantRepository(AssetEntity) private readonly assets: Repository<AssetEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly memberships: MembershipsService,
    private readonly audit: AuditService,
  ) {}

  async list(viewer: ScopeViewer, projectId: number): Promise<AssessmentsView> {
    const project = await this.requireProject(viewer, projectId);
    const [rows, assets] = await Promise.all([
      this.assessments.find({
        where: { projectId: project.id },
        order: { validFrom: 'ASC', id: 'ASC' },
      }),
      this.assets.find({
        where: { projectId: project.id },
        select: { id: true, name: true },
        order: { name: 'ASC' },
      }),
    ]);
    const links = await this.linksFor(rows.map((row) => row.id));
    const assessors = await this.assessorsFor(rows.map((row) => row.id));
    const names = new Map(assets.map((asset) => [asset.id, asset.name]));
    const userIds = [...new Set(assessors.map((link) => link.userId))];
    const people = userIds.length
      ? await this.users.find({ where: { id: In(userIds) } })
      : [];
    const userNames = new Map(people.map((user) => [user.id, user.displayName || user.username]));
    return {
      items: rows.map((row) => this.toView(row, links, names, assessors, userNames)),
      summary: this.buildSummary(rows, links, new Set(assets.map((asset) => asset.id))),
      options: {
        assets: assets.map((asset) => ({ id: asset.id, name: asset.name })),
        assessors: await this.assessorOptions(project),
      },
    };
  }

  /** The department's active accounts, which are the only valid assessors. */
  private async assessorOptions(project: ProjectEntity): Promise<Array<{ id: number; name: string }>> {
    const memberIds = await this.memberships.userIdsInWorkspace(project.workspaceId);
    if (!memberIds.length) return [];
    const users = await this.users.find({
      where: { id: In(memberIds), isActive: true },
      order: { username: 'ASC' },
    });
    return users.map((user) => ({ id: user.id, name: user.displayName || user.username }));
  }

  /** Counters for the project overview and health endpoints. */
  async summary(projectId: number): Promise<AssessmentSummary> {
    const [rows, assets] = await Promise.all([
      this.assessments.find({ where: { projectId } }),
      this.assets.find({ where: { projectId }, select: { id: true } }),
    ]);
    const links = await this.linksFor(rows.map((row) => row.id));
    return this.buildSummary(rows, links, new Set(assets.map((asset) => asset.id)));
  }

  async create(
    viewer: ScopeViewer,
    projectId: number,
    dto: CreateAssessmentDto,
  ): Promise<AssessmentView> {
    const project = await this.requireProject(viewer, projectId);
    this.assertWritable(project);
    const name = (dto.name || '').trim();
    if (!name) throw new BadRequestException('An assessment needs a name');
    this.assertEnum(dto.kind, ASSESSMENT_KINDS, 'Kind');
    this.assertEnum(dto.status, ASSESSMENT_STATUSES, 'Status');

    const status = dto.status ?? 'planned';
    const validFrom = this.toDate(dto.validFrom, 'start');
    const validTo = this.toDate(dto.validTo, 'end');
    this.assertWindow(validFrom, validTo);
    const scope = await this.requireProjectAssets(project, dto.assetIds);
    const assessorUserIds = await this.requireAssessors(project, dto.assessorUserIds);
    const authorizationRef = this.clean(dto.authorizationRef);
    const authorizedBy = this.clean(dto.authorizedBy);
    this.assertAuthorization(status, {
      assetIds: scope.ids,
      authorizationRef,
      authorizedBy,
      validFrom,
      validTo,
    });

    const saved = await this.persist(
      this.assessments.create({
        workspaceId: project.workspaceId,
        projectId: project.id,
        name,
        kind: dto.kind ?? 'penetration_test',
        status,
        authorizationRef,
        authorizedBy,
        validFrom,
        validTo,
        notes: this.clean(dto.notes),
        createdByUserId: viewer.id ?? null,
      }),
      scope.ids,
      assessorUserIds,
    );
    await this.record('project.assessment.create', project, viewer, saved.id, {
      name: saved.name,
      status: saved.status,
    });
    return this.viewOf(saved);
  }

  async update(
    viewer: ScopeViewer,
    assessmentId: number,
    dto: UpdateAssessmentDto,
  ): Promise<AssessmentView> {
    const row = await this.assessments.findOne({ where: { id: assessmentId } });
    if (!row) throw new NotFoundException(`Assessment ${assessmentId} not found`);
    const project = await this.requireProject(viewer, row.projectId);
    this.assertWritable(project);
    this.assertEnum(dto.kind, ASSESSMENT_KINDS, 'Kind');
    this.assertEnum(dto.status, ASSESSMENT_STATUSES, 'Status');

    // The next state is assembled and validated before anything is written to
    // the row: a rejected edit must leave the record exactly as it was.
    const next = {
      name: row.name,
      kind: row.kind,
      status: row.status,
      authorizationRef: row.authorizationRef,
      authorizedBy: row.authorizedBy,
      notes: row.notes,
      validFrom: row.validFrom,
      validTo: row.validTo,
    };
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (!name) throw new BadRequestException('An assessment needs a name');
      next.name = name;
    }
    if (dto.kind !== undefined) next.kind = dto.kind;
    if (dto.status !== undefined) next.status = dto.status;
    if (dto.authorizationRef !== undefined) next.authorizationRef = this.clean(dto.authorizationRef);
    if (dto.authorizedBy !== undefined) next.authorizedBy = this.clean(dto.authorizedBy);
    if (dto.notes !== undefined) next.notes = this.clean(dto.notes);
    if (dto.validFrom !== undefined) next.validFrom = this.toDate(dto.validFrom, 'start');
    if (dto.validTo !== undefined) next.validTo = this.toDate(dto.validTo, 'end');

    const assetIds = dto.assetIds !== undefined
      ? (await this.requireProjectAssets(project, dto.assetIds)).ids
      : (await this.linksFor([row.id])).map((link) => link.assetId);
    const assessorUserIds = dto.assessorUserIds !== undefined
      ? await this.requireAssessors(project, dto.assessorUserIds)
      : (await this.assessorsFor([row.id])).map((link) => link.userId);

    this.assertTransition(row.status, next.status);
    this.assertWindow(next.validFrom, next.validTo);
    this.assertAuthorization(next.status, {
      assetIds,
      authorizationRef: next.authorizationRef,
      authorizedBy: next.authorizedBy,
      validFrom: next.validFrom,
      validTo: next.validTo,
    });

    const previousStatus = row.status;
    Object.assign(row, next);
    const saved = await this.persist(row, assetIds, assessorUserIds);
    await this.record('project.assessment.update', project, viewer, saved.id, {
      status: saved.status,
      from: previousStatus,
    });
    return this.viewOf(saved);
  }

  async remove(viewer: ScopeViewer, assessmentId: number): Promise<void> {
    const row = await this.assessments.findOne({ where: { id: assessmentId } });
    if (!row) throw new NotFoundException(`Assessment ${assessmentId} not found`);
    const project = await this.requireProject(viewer, row.projectId);
    this.assertWritable(project);
    if (!ASSESSMENT_DELETABLE_STATUSES.includes(row.status)) {
      throw new BadRequestException(
        'Only a planned or cancelled assessment can be deleted; cancel the engagement instead',
      );
    }
    await this.assessments.manager.transaction(async (manager) => {
      await manager.getRepository(ProjectAssessmentAssetEntity).delete({ assessmentId: row.id });
      await manager.getRepository(ProjectAssessmentAssessorEntity).delete({ assessmentId: row.id });
      await manager.getRepository(ProjectAssessmentEntity).delete({ id: row.id });
    });
    await this.record('project.assessment.delete', project, viewer, row.id, { name: row.name });
  }

  // ------------------------------- helpers -------------------------------

  /**
   * The assessment row and its scope are written together: a half-applied edit
   * could leave an authorized engagement with no assets, which is exactly the
   * state the invariant forbids.
   */
  private async persist(
    row: ProjectAssessmentEntity,
    assetIds: number[],
    assessorUserIds: number[],
  ): Promise<ProjectAssessmentEntity> {
    return this.assessments.manager.transaction(async (manager) => {
      const assessments = manager.getRepository(ProjectAssessmentEntity);
      const links = manager.getRepository(ProjectAssessmentAssetEntity);
      const assessors = manager.getRepository(ProjectAssessmentAssessorEntity);
      const saved = await assessments.save(row);
      await links.delete({ assessmentId: saved.id });
      if (assetIds.length) {
        await links.save(assetIds.map((assetId) => links.create({ assessmentId: saved.id, assetId })));
      }
      await assessors.delete({ assessmentId: saved.id });
      if (assessorUserIds.length) {
        await assessors.save(assessorUserIds.map((userId) => assessors.create({ assessmentId: saved.id, userId })));
      }
      return saved;
    });
  }

  private async viewOf(row: ProjectAssessmentEntity): Promise<AssessmentView> {
    const [links, assessors] = await Promise.all([
      this.linksFor([row.id]),
      this.assessorsFor([row.id]),
    ]);
    const ids = links.map((link) => link.assetId);
    const userIds = assessors.map((link) => link.userId);
    const [assets, users] = await Promise.all([
      ids.length ? this.assets.find({ where: { id: In(ids) }, select: { id: true, name: true } }) : Promise.resolve([]),
      userIds.length ? this.users.find({ where: { id: In(userIds) } }) : Promise.resolve([]),
    ]);
    return this.toView(
      row,
      links,
      new Map(assets.map((asset) => [asset.id, asset.name])),
      assessors,
      new Map(users.map((user) => [user.id, user.displayName || user.username])),
    );
  }

  private async linksFor(assessmentIds: number[]): Promise<ProjectAssessmentAssetEntity[]> {
    if (!assessmentIds.length) return [];
    return this.links.find({ where: { assessmentId: In(assessmentIds) } });
  }

  private async assessorsFor(assessmentIds: number[]): Promise<ProjectAssessmentAssessorEntity[]> {
    if (!assessmentIds.length) return [];
    return this.assessorLinks.find({ where: { assessmentId: In(assessmentIds) } });
  }

  private toView(
    row: ProjectAssessmentEntity,
    links: ProjectAssessmentAssetEntity[],
    names: Map<number, string>,
    assessorLinks: ProjectAssessmentAssessorEntity[],
    userNames: Map<number, string>,
    now = new Date(),
  ): AssessmentView {
    const scoped = links
      .filter((link) => link.assessmentId === row.id)
      .map((link) => ({ id: link.assetId, name: names.get(link.assetId) ?? `#${link.assetId}` }));
    const assessors = assessorLinks
      .filter((link) => link.assessmentId === row.id)
      .map((link) => ({ id: link.userId, name: userNames.get(link.userId) ?? `#${link.userId}` }))
      .sort((left, right) => left.name.localeCompare(right.name));
    return {
      id: row.id,
      projectId: row.projectId,
      name: row.name,
      kind: row.kind,
      status: row.status,
      authorizationRef: row.authorizationRef ?? null,
      authorizedBy: row.authorizedBy ?? null,
      validFrom: row.validFrom,
      validTo: row.validTo,
      notes: row.notes,
      createdByUserId: row.createdByUserId ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      ...this.derive(row, now),
      assets: scoped,
      assetCount: scoped.length,
      assessors,
    };
  }

  /**
   * Window state and authorization state are derived on read: a stored flag
   * would go stale the moment the clock passed the end date, and a stale flag
   * is worse than no flag in a compliance view.
   */
  private derive(
    row: ProjectAssessmentEntity,
    now: Date,
  ): {
    windowState: AssessmentWindowState;
    authorizationActive: boolean;
    expiringSoon: boolean;
    expiredAuthorization: boolean;
  } {
    const from = row.validFrom ? new Date(row.validFrom).getTime() : null;
    const to = row.validTo ? new Date(row.validTo).getTime() : null;
    const stamp = now.getTime();
    const windowState: AssessmentWindowState = from == null && to == null
      ? 'unscheduled'
      : from != null && stamp < from
        ? 'upcoming'
        : to != null && stamp > to
          ? 'closed'
          : 'open';
    const engaged = row.status === 'authorized' || row.status === 'in_progress';
    const authorizationActive = engaged && windowState === 'open';
    return {
      windowState,
      authorizationActive,
      expiringSoon: authorizationActive && to != null && to - stamp <= WEEK_MS,
      expiredAuthorization: engaged && windowState === 'closed',
    };
  }

  private buildSummary(
    rows: ProjectAssessmentEntity[],
    links: ProjectAssessmentAssetEntity[],
    projectAssetIds: Set<number>,
    now = new Date(),
  ): AssessmentSummary {
    const perAssessment = new Map<number, number[]>();
    for (const link of links) {
      const list = perAssessment.get(link.assessmentId) ?? [];
      list.push(link.assetId);
      perAssessment.set(link.assessmentId, list);
    }
    const summary: AssessmentSummary = {
      total: rows.length,
      active: 0,
      authorized: 0,
      inProgress: 0,
      planned: 0,
      completed: 0,
      cancelled: 0,
      expiringSoon: 0,
      expiredAuthorization: 0,
      coverage: { totalAssets: projectAssetIds.size, coveredAssets: 0, uncoveredAssets: 0, rate: 0 },
      byStatus: {},
      byKind: {},
    };
    const covered = new Set<number>();
    for (const row of rows) {
      const derived = this.derive(row, now);
      summary.byStatus[row.status] = (summary.byStatus[row.status] ?? 0) + 1;
      summary.byKind[row.kind] = (summary.byKind[row.kind] ?? 0) + 1;
      if (row.status === 'planned') summary.planned += 1;
      if (row.status === 'authorized') summary.authorized += 1;
      if (row.status === 'in_progress') {
        summary.inProgress += 1;
        summary.authorized += 1;
      }
      if (row.status === 'completed') summary.completed += 1;
      if (row.status === 'cancelled') summary.cancelled += 1;
      if (derived.authorizationActive) summary.active += 1;
      if (derived.expiringSoon) summary.expiringSoon += 1;
      if (derived.expiredAuthorization) summary.expiredAuthorization += 1;
      // A cancelled engagement tested nothing, so it must not claim coverage.
      if (row.status === 'cancelled') continue;
      for (const assetId of perAssessment.get(row.id) ?? []) {
        if (projectAssetIds.has(assetId)) covered.add(assetId);
      }
    }
    summary.coverage.coveredAssets = covered.size;
    summary.coverage.uncoveredAssets = Math.max(0, projectAssetIds.size - covered.size);
    summary.coverage.rate = projectAssetIds.size
      ? Math.round((covered.size / projectAssetIds.size) * 100)
      : 0;
    return summary;
  }

  private async requireProject(viewer: ScopeViewer, projectId: number): Promise<ProjectEntity> {
    // The project row is control-plane data while the assessment rows follow the
    // department schema, so a request that resolves outside a department context
    // must still find the project it is scoped to instead of reporting a 404.
    const project = await this.projects.findOne({ where: { id: projectId } })
      ?? await this.projectRecords.findOne({ where: { id: projectId } });
    if (!project) throw new NotFoundException(`Project ${projectId} not found`);
    if (viewer.role !== 'admin' && (viewer.workspaceId == null || viewer.workspaceId !== project.workspaceId)) {
      throw new ForbiddenException('This project belongs to another department');
    }
    return project;
  }

  private assertWritable(project: ProjectEntity): void {
    if (project.status === 'archived') {
      throw new BadRequestException('An archived project keeps its assessments readable but refuses changes');
    }
  }

  /** Deduplicates, then proves every id is an asset of this project. */
  private async requireProjectAssets(
    project: ProjectEntity,
    assetIds?: number[] | null,
  ): Promise<{ ids: number[] }> {
    const ids = [...new Set((assetIds ?? []).filter((id) => Number.isInteger(id) && id > 0))];
    if (!ids.length) return { ids };
    const rows = await this.assets.find({ where: { id: In(ids) } });
    const byId = new Map(rows.map((asset) => [asset.id, asset]));
    for (const id of ids) {
      const asset = byId.get(id);
      if (!asset || asset.projectId !== project.id || asset.workspaceId !== project.workspaceId) {
        throw new BadRequestException(`Asset ${id} does not belong to this project`);
      }
    }
    return { ids };
  }

  /** Deduplicates, then proves every id is an active account of this department. */
  private async requireAssessors(
    project: ProjectEntity,
    userIds?: number[] | null,
  ): Promise<number[]> {
    const ids = [...new Set((userIds ?? []).filter((id) => Number.isInteger(id) && id > 0))];
    if (!ids.length) return [];
    const users = await this.users.find({ where: { id: In(ids), isActive: true } });
    if (users.length !== ids.length) {
      throw new BadRequestException('Every assessor must be an active account');
    }
    const allowed = await Promise.all(users.map(async (user) => {
      const memberships = await this.memberships.forUser(user.id);
      return memberships.some((row) => row.workspaceId === project.workspaceId) ? user.id : null;
    }));
    if (allowed.some((id) => id == null)) {
      throw new BadRequestException('Every assessor must be a member of this department');
    }
    return ids;
  }

  /**
   * Anything past `planned` claims written authorization for a named scope, so
   * the paperwork cannot be partially filled. The gaps are named in the error
   * so a caller knows exactly which field to supply.
   */
  private assertAuthorization(
    status: AssessmentStatus,
    parts: {
      assetIds: number[];
      authorizationRef: string | null;
      authorizedBy: string | null;
      validFrom: Date | null;
      validTo: Date | null;
    },
  ): void {
    if (!ASSESSMENT_AUTHORIZATION_STATUSES.includes(status)) return;
    const missing: string[] = [];
    if (!parts.assetIds.length) missing.push('at least one asset in scope');
    if (!parts.authorizationRef) missing.push('the authorization reference');
    if (!parts.authorizedBy) missing.push('who authorized it');
    if (!parts.validFrom) missing.push('the window start');
    if (!parts.validTo) missing.push('the window end');
    if (missing.length) {
      throw new BadRequestException(`An assessment marked ${status} needs ${missing.join(', ')}`);
    }
  }

  private assertTransition(from: AssessmentStatus, to: AssessmentStatus): void {
    if (from === to) return;
    if (!ASSESSMENT_TRANSITIONS[from].includes(to)) {
      throw new BadRequestException(`An assessment cannot move from ${from} to ${to}`);
    }
  }

  private assertWindow(validFrom: Date | null, validTo: Date | null): void {
    if (validFrom && validTo && validFrom.getTime() > validTo.getTime()) {
      throw new BadRequestException('The window cannot start after it ends');
    }
  }

  /**
   * A date-only start is the beginning of that UTC day and a date-only end is
   * its last instant, so a window that ends today is still open today.
   */
  private toDate(value: string | null | undefined, edge: 'start' | 'end'): Date | null {
    if (value == null || value === '') return null;
    const raw = DATE_ONLY.test(value)
      ? `${value}T${edge === 'end' ? '23:59:59.999' : '00:00:00.000'}Z`
      : value;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) throw new BadRequestException(`Invalid date: ${value}`);
    return parsed;
  }

  private assertEnum(value: string | undefined, allowed: ReadonlyArray<string>, label: string): void {
    if (value !== undefined && !allowed.includes(value)) {
      throw new BadRequestException(`${label} must be one of: ${allowed.join(', ')}`);
    }
  }

  private clean(value?: string | null): string | null {
    const text = (value || '').trim();
    return text ? text : null;
  }

  private async record(
    action: string,
    project: ProjectEntity,
    viewer: ScopeViewer,
    assessmentId: number,
    metadata: Record<string, unknown>,
  ): Promise<void> {
    await this.audit.record({
      workspaceId: project.workspaceId,
      actorUserId: viewer.id,
      action,
      targetType: 'project',
      targetId: project.id,
      metadata: { ...metadata, assessmentId },
    });
  }
}
