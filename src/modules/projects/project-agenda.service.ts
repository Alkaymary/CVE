import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import {
  AGENDA_CLOSED_STATUSES,
  AGENDA_KINDS,
  AGENDA_PRIORITIES,
  AGENDA_STATUSES,
  AgendaKind,
  AgendaPriority,
  AgendaStatus,
  ProjectAgendaItemAssetEntity,
  ProjectAgendaItemAssigneeEntity,
  ProjectAgendaItemEntity,
} from '../../core/entities/project-agenda-item.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import {
  AgendaEventKind,
  ProjectAgendaEventEntity,
  ProjectAgendaMessageEntity,
  ProjectAgendaMessageFileEntity,
} from '../../core/entities/project-agenda-message.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { AuditService } from '../audit/audit.service';
import { MembershipsService } from '../auth/memberships.service';
import { ScopeViewer } from '../auth/user-scope.service';
import { CreateAgendaItemDto, UpdateAgendaItemDto } from './dto/agenda.dto';

/** Seven days ahead, matching the "due this week" bucket in the agenda tab. */
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export interface AgendaSummary {
  total: number;
  open: number;
  overdue: number;
  dueThisWeek: number;
  done: number;
  cancelled: number;
  blocked: number;
  /** Done as a share of items that still count: done / (total - cancelled). */
  completionRate: number;
  nextDueAt: Date | null;
  byKind: Record<string, number>;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
}

/** A named link on an item: an account or an asset. */
export interface AgendaLink {
  id: number;
  name: string;
}

export interface AgendaItemView {
  id: number;
  projectId: number;
  kind: AgendaKind;
  title: string;
  description: string | null;
  priority: AgendaPriority;
  status: AgendaStatus;
  /** Every account responsible for the item; empty means unassigned. */
  assignees: AgendaLink[];
  dueAt: Date | null;
  startsAt: Date | null;
  /** Every asset the item covers; empty means the work is not asset-bound. */
  assets: AgendaLink[];
  cveId: string | null;
  createdByUserId: number | null;
  createdAt: Date;
  updatedAt: Date;
  /** Derived: still open and past its due instant. Never stored. */
  overdue: boolean;
}

export interface AgendaView {
  items: AgendaItemView[];
  summary: AgendaSummary;
  /**
   * What the create/edit form may link to. Supplied by the server so a viewer
   * with `projects:view` does not need the platform user directory or the
   * department-wide asset permission to fill the pickers.
   */
  options: {
    assets: AgendaLink[];
    assignees: AgendaLink[];
  };
}

/** Links grouped by item id, so one query per join table serves a whole list. */
interface ItemLinks {
  assignees: Map<number, number[]>;
  assets: Map<number, number[]>;
}

/**
 * The project agenda: milestones, tasks, meetings, assessments, deliverables,
 * deadlines, risks, approvals and remediation follow-ups in one list.
 *
 * An item may belong to several accounts and several assets. Both are sets in
 * their own join tables rather than columns, because "who owns this" and "what
 * does it cover" are plural by nature and a comma-separated column would put a
 * parser between the UI and the database.
 *
 * Overdue state is derived from `dueAt` and `status` on read, so a stale row
 * cannot report itself as on time and no background job has to rewrite it.
 */
@Injectable()
export class ProjectAgendaService {
  constructor(
    @InjectTenantRepository(ProjectAgendaItemEntity)
    private readonly items: Repository<ProjectAgendaItemEntity>,
    @InjectTenantRepository(ProjectAgendaItemAssigneeEntity)
    private readonly assigneeLinks: Repository<ProjectAgendaItemAssigneeEntity>,
    @InjectTenantRepository(ProjectAgendaItemAssetEntity)
    private readonly assetLinks: Repository<ProjectAgendaItemAssetEntity>,
    @InjectTenantRepository(ProjectAgendaEventEntity)
    private readonly events: Repository<ProjectAgendaEventEntity>,
    @InjectTenantRepository(ProjectAgendaMessageEntity)
    private readonly messages: Repository<ProjectAgendaMessageEntity>,
    @InjectTenantRepository(ProjectEntity) private readonly projects: Repository<ProjectEntity>,
    @InjectRepository(ProjectEntity) private readonly projectRecords: Repository<ProjectEntity>,
    @InjectRepository(ProjectAgendaItemEntity) private readonly agendaRecords: Repository<ProjectAgendaItemEntity>,
    @InjectTenantRepository(AssetEntity) private readonly assets: Repository<AssetEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(CveEntity) private readonly cves: Repository<CveEntity>,
    private readonly memberships: MembershipsService,
    private readonly audit: AuditService,
    // Control-plane copies of the same tables, used when a request resolves
    // outside a department context. Appended last so existing wiring stays put.
    @InjectRepository(ProjectAgendaItemAssigneeEntity)
    private readonly assigneeRecords: Repository<ProjectAgendaItemAssigneeEntity>,
    @InjectRepository(ProjectAgendaItemAssetEntity)
    private readonly assetRecords: Repository<ProjectAgendaItemAssetEntity>,
    @InjectRepository(ProjectAgendaEventEntity)
    private readonly eventRecords: Repository<ProjectAgendaEventEntity>,
    @InjectRepository(ProjectAgendaMessageEntity)
    private readonly messageRecords: Repository<ProjectAgendaMessageEntity>,
  ) {}

  /**
   * The tables this request reads and writes. One plane per request, so an item
   * is never created in one schema, listed from another and deleted from a
   * third: that mismatch is what made a delete answer 204 while the row stayed.
   */
  private repos(scoped: boolean): {
    items: Repository<ProjectAgendaItemEntity>;
    assignees: Repository<ProjectAgendaItemAssigneeEntity>;
    assets: Repository<ProjectAgendaItemAssetEntity>;
    events: Repository<ProjectAgendaEventEntity>;
    messages: Repository<ProjectAgendaMessageEntity>;
  } {
    return scoped
      ? {
        items: this.items,
        assignees: this.assigneeLinks,
        assets: this.assetLinks,
        events: this.events,
        messages: this.messages,
      }
      : {
        items: this.agendaRecords,
        assignees: this.assigneeRecords,
        assets: this.assetRecords,
        events: this.eventRecords,
        messages: this.messageRecords,
      };
  }

  async list(viewer: ScopeViewer, projectId: number): Promise<AgendaView> {
    const { project, scoped } = await this.requireProject(viewer, projectId);
    const repos = this.repos(scoped);
    const rows = await repos.items.find({
      where: { projectId: project.id },
      order: { dueAt: 'ASC', id: 'ASC' },
    });
    const links = await this.linksFor(scoped, rows.map((row) => row.id));
    const names = await this.resolveNames(links);
    const items = rows.map((row) => this.toView(row, links, names));
    return { items, summary: this.buildSummary(rows), options: await this.options(project) };
  }

  /** The project's assets plus the department's active accounts, for the form. */
  private async options(project: ProjectEntity): Promise<AgendaView['options']> {
    const [assets, memberIds] = await Promise.all([
      this.assets.find({ where: { projectId: project.id }, select: { id: true, name: true }, order: { name: 'ASC' } }),
      this.memberships.userIdsInWorkspace(project.workspaceId),
    ]);
    const users = memberIds.length
      ? await this.users.find({ where: { id: In(memberIds), isActive: true }, order: { username: 'ASC' } })
      : [];
    return {
      assets: assets.map((asset) => ({ id: asset.id, name: asset.name })),
      assignees: users.map((user) => ({ id: user.id, name: user.displayName || user.username })),
    };
  }

  /** Counters for the project overview and health endpoints. */
  async summary(projectId: number): Promise<AgendaSummary> {
    // Called from the overview, where the plane is not known: the department
    // rows win, and the control table is only read when the department has none.
    const scoped = await this.items.find({ where: { projectId } });
    const rows = scoped.length ? scoped : await this.agendaRecords.find({ where: { projectId } });
    return this.buildSummary(rows);
  }

  async create(viewer: ScopeViewer, projectId: number, dto: CreateAgendaItemDto): Promise<AgendaItemView> {
    const { project, scoped } = await this.requireProject(viewer, projectId);
    const repos = this.repos(scoped);
    this.assertWritable(project);
    const title = (dto.title || '').trim();
    if (!title) throw new BadRequestException('A title is required');
    this.assertEnum(dto.kind, AGENDA_KINDS, 'Kind');
    this.assertEnum(dto.priority, AGENDA_PRIORITIES, 'Priority');
    this.assertEnum(dto.status, AGENDA_STATUSES, 'Status');
    const dueAt = this.toDate(dto.dueAt, 'end');
    const startsAt = this.toDate(dto.startsAt, 'start');
    this.assertWindow(startsAt, dueAt);
    const assetIds = await this.requireProjectAssets(project, dto.assetIds);
    const assigneeUserIds = await this.requireAssignees(project, dto.assigneeUserIds);
    const cveId = await this.requireCve(dto.cveId);

    const saved = await repos.items.manager.transaction(async (manager) => {
      const items = manager.getRepository(ProjectAgendaItemEntity);
      const row = await items.save(items.create({
        workspaceId: project.workspaceId,
        projectId: project.id,
        kind: dto.kind ?? 'task',
        title,
        description: this.clean(dto.description),
        priority: dto.priority ?? 'medium',
        status: dto.status ?? 'planned',
        dueAt,
        startsAt,
        cveId,
        createdByUserId: viewer.id ?? null,
      }));
      await this.replaceLinks(manager, row.id, { assigneeUserIds, assetIds });
      await this.writeEvent(manager, row, project, viewer, 'created', { kind: row.kind });
      return row;
    });

    await this.record('project.agenda.create', project, viewer, saved.id, {
      title,
      kind: saved.kind,
      assignees: assigneeUserIds.length,
      assets: assetIds.length,
    });
    return this.present(saved, scoped);
  }

  async update(viewer: ScopeViewer, itemId: number, dto: UpdateAgendaItemDto): Promise<AgendaItemView> {
    const scopedRow = await this.items.findOne({ where: { id: itemId } });
    const row = scopedRow ?? await this.agendaRecords.findOne({ where: { id: itemId } });
    if (!row) throw new NotFoundException(`Agenda item ${itemId} not found`);
    const scoped = scopedRow != null;
    const repos = this.repos(scoped);
    const { project } = await this.requireProject(viewer, row.projectId);
    this.assertWritable(project);
    this.assertEnum(dto.kind, AGENDA_KINDS, 'Kind');
    this.assertEnum(dto.priority, AGENDA_PRIORITIES, 'Priority');
    this.assertEnum(dto.status, AGENDA_STATUSES, 'Status');

    // The history is written from this snapshot, so an edit is described by
    // what actually changed rather than by what the client sent.
    const before = {
      title: row.title,
      description: row.description,
      kind: row.kind,
      priority: row.priority,
      status: row.status,
      dueAt: row.dueAt ? new Date(row.dueAt).toISOString() : null,
      startsAt: row.startsAt ? new Date(row.startsAt).toISOString() : null,
      cveId: row.cveId,
    };

    // Both sets are validated before anything is written, so a rejected id
    // cannot leave the item half-updated.
    const nextAssignees = dto.assigneeUserIds === undefined
      ? undefined
      : await this.requireAssignees(project, dto.assigneeUserIds);
    const nextAssets = dto.assetIds === undefined
      ? undefined
      : await this.requireProjectAssets(project, dto.assetIds);
    // The names as they stand now, so a removal can still be named later.
    const current = nextAssignees === undefined && nextAssets === undefined
      ? null
      : await this.linksFor(scoped, [row.id]);
    const currentAssigneeNames = current ? await this.userNames(current.assignees.get(row.id) ?? []) : [];
    const currentAssetNames = current ? await this.assetNames(current.assets.get(row.id) ?? []) : [];
    const nextAssigneeNames = nextAssignees === undefined ? null : await this.userNames(nextAssignees);
    const nextAssetNames = nextAssets === undefined ? null : await this.assetNames(nextAssets);

    if (dto.title !== undefined) {
      const title = dto.title.trim();
      if (!title) throw new BadRequestException('A title is required');
      row.title = title;
    }
    if (dto.description !== undefined) row.description = this.clean(dto.description);
    if (dto.kind !== undefined) row.kind = dto.kind;
    if (dto.priority !== undefined) row.priority = dto.priority;
    if (dto.status !== undefined) row.status = dto.status;
    if (dto.dueAt !== undefined) row.dueAt = this.toDate(dto.dueAt, 'end');
    if (dto.startsAt !== undefined) row.startsAt = this.toDate(dto.startsAt, 'start');
    if (dto.cveId !== undefined) row.cveId = await this.requireCve(dto.cveId);

    this.assertWindow(row.startsAt, row.dueAt);
    const saved = await repos.items.manager.transaction(async (manager) => {
      const items = manager.getRepository(ProjectAgendaItemEntity);
      const updated = await items.save(row);
      if (nextAssignees !== undefined || nextAssets !== undefined) {
        await this.replaceLinks(manager, updated.id, {
          assigneeUserIds: nextAssignees,
          assetIds: nextAssets,
        });
      }

      if (before.status !== updated.status) {
        await this.writeEvent(manager, updated, project, viewer, 'status', {
          from: before.status,
          to: updated.status,
        });
      }
      if (before.priority !== updated.priority) {
        await this.writeEvent(manager, updated, project, viewer, 'priority', {
          from: before.priority,
          to: updated.priority,
        });
      }
      if (nextAssigneeNames) {
        const diff = this.nameDiff(currentAssigneeNames, nextAssigneeNames);
        if (diff.added.length || diff.removed.length) {
          await this.writeEvent(manager, updated, project, viewer, 'assignment', diff);
        }
      }
      if (nextAssetNames) {
        const diff = this.nameDiff(currentAssetNames, nextAssetNames);
        if (diff.added.length || diff.removed.length) {
          await this.writeEvent(manager, updated, project, viewer, 'assets', diff);
        }
      }

      const after = {
        title: updated.title,
        description: updated.description,
        kind: updated.kind,
        dueAt: updated.dueAt ? new Date(updated.dueAt).toISOString() : null,
        startsAt: updated.startsAt ? new Date(updated.startsAt).toISOString() : null,
        cveId: updated.cveId,
      };
      const fields: string[] = [];
      if (after.title !== before.title) fields.push('title');
      if (after.description !== before.description) fields.push('description');
      if (after.kind !== before.kind) fields.push('kind');
      if (after.dueAt !== before.dueAt) fields.push('dueAt');
      if (after.startsAt !== before.startsAt) fields.push('startsAt');
      if (after.cveId !== before.cveId) fields.push('cveId');
      if (fields.length) {
        await this.writeEvent(manager, updated, project, viewer, 'updated', { fields });
      }
      return updated;
    });
    await this.record('project.agenda.update', project, viewer, saved.id, { status: saved.status });
    return this.present(saved, scoped);
  }

  async remove(viewer: ScopeViewer, itemId: number): Promise<void> {
    const scopedRow = await this.items.findOne({ where: { id: itemId } });
    const row = scopedRow ?? await this.agendaRecords.findOne({ where: { id: itemId } });
    if (!row) throw new NotFoundException(`Agenda item ${itemId} not found`);
    const scoped = scopedRow != null;
    const repos = this.repos(scoped);
    const { project } = await this.requireProject(viewer, row.projectId);
    this.assertWritable(project);
    // The conversation and the history belong to the item, so they go with it,
    // on the same plane the item was read from.
    const messageIds = (await repos.messages.find({ where: { itemId: row.id }, select: { id: true } }))
      .map((message) => message.id);
    await repos.items.manager.transaction(async (manager) => {
      await manager.getRepository(ProjectAgendaItemAssigneeEntity).delete({ itemId: row.id });
      await manager.getRepository(ProjectAgendaItemAssetEntity).delete({ itemId: row.id });
      if (messageIds.length) {
        await manager.getRepository(ProjectAgendaMessageFileEntity).delete({ messageId: In(messageIds) });
      }
      await manager.getRepository(ProjectAgendaMessageEntity).delete({ itemId: row.id });
      await manager.getRepository(ProjectAgendaEventEntity).delete({ itemId: row.id });
      await manager.getRepository(ProjectAgendaItemEntity).delete({ id: row.id });
    });
    await this.record('project.agenda.delete', project, viewer, row.id, { title: row.title });
  }

  // ------------------------------- helpers -------------------------------

  /**
   * Resolves one item and its project for a viewer. The thread service uses it
   * so an item id is authorised exactly the same way on every route.
   */
  async context(viewer: ScopeViewer, itemId: number): Promise<{
    item: ProjectAgendaItemEntity;
    project: ProjectEntity;
    /** True when the row came from the department schema, false when control. */
    scoped: boolean;
  }> {
    // The item row follows the department schema while the project row is
    // control-plane data, and a request that resolves outside a department
    // context must still find what it is scoped to instead of reporting 404.
    const scoped = await this.items.findOne({ where: { id: itemId } });
    const item = scoped ?? await this.agendaRecords.findOne({ where: { id: itemId } });
    if (!item) throw new NotFoundException(`Agenda item ${itemId} not found`);
    const { project } = await this.requireProject(viewer, item.projectId);
    return { item, project, scoped: scoped != null };
  }

  /** The public view of one row, used by the thread payload. */
  async render(row: ProjectAgendaItemEntity, scoped = true): Promise<AgendaItemView> {
    return this.present(row, scoped);
  }

  /** Names of the given accounts, keyed by id, for a history entry. */
  private async userNames(ids: number[]): Promise<string[]> {
    const wanted = [...new Set(ids)];
    if (!wanted.length) return [];
    const users = await this.users.find({ where: { id: In(wanted) } });
    const byId = new Map(users.map((user) => [user.id, user.displayName || user.username]));
    return wanted.map((id) => byId.get(id)).filter((name): name is string => Boolean(name));
  }

  private async assetNames(ids: number[]): Promise<string[]> {
    const wanted = [...new Set(ids)];
    if (!wanted.length) return [];
    const assets = await this.assets.find({ where: { id: In(wanted) } });
    const byId = new Map(assets.map((asset) => [asset.id, asset.name]));
    return wanted.map((id) => byId.get(id)).filter((name): name is string => Boolean(name));
  }

  /** Names added and removed between two sets, compared case-sensitively. */
  private nameDiff(before: string[], after: string[]): { added: string[]; removed: string[] } {
    const from = new Set(before);
    const to = new Set(after);
    return {
      added: after.filter((name) => !from.has(name)),
      removed: before.filter((name) => !to.has(name)),
    };
  }

  /** One history entry, written inside the same transaction as the change. */
  private async writeEvent(
    manager: EntityManager,
    row: ProjectAgendaItemEntity,
    project: ProjectEntity,
    viewer: ScopeViewer,
    kind: AgendaEventKind,
    changes: Record<string, unknown>,
  ): Promise<void> {
    const events = manager.getRepository(ProjectAgendaEventEntity);
    await events.save(events.create({
      workspaceId: project.workspaceId,
      itemId: row.id,
      actorUserId: viewer.id ?? null,
      kind,
      changes,
    }));
  }

  /** Writes one item's links, replacing whichever set was supplied. */
  private async replaceLinks(
    manager: EntityManager,
    itemId: number,
    next: { assigneeUserIds?: number[]; assetIds?: number[] },
  ): Promise<void> {
    if (next.assigneeUserIds !== undefined) {
      const repo = manager.getRepository(ProjectAgendaItemAssigneeEntity);
      await repo.delete({ itemId });
      if (next.assigneeUserIds.length) {
        await repo.save(next.assigneeUserIds.map((userId) => repo.create({ itemId, userId })));
      }
    }
    if (next.assetIds !== undefined) {
      const repo = manager.getRepository(ProjectAgendaItemAssetEntity);
      await repo.delete({ itemId });
      if (next.assetIds.length) {
        await repo.save(next.assetIds.map((assetId) => repo.create({ itemId, assetId })));
      }
    }
  }

  private async linksFor(scoped: boolean, itemIds: number[]): Promise<ItemLinks> {
    if (!itemIds.length) return { assignees: new Map(), assets: new Map() };
    const repos = this.repos(scoped);
    const [assignees, assets] = await Promise.all([
      repos.assignees.find({ where: { itemId: In(itemIds) } }),
      repos.assets.find({ where: { itemId: In(itemIds) } }),
    ]);
    const group = <T>(rows: T[], key: (row: T) => number, value: (row: T) => number) => {
      const map = new Map<number, number[]>();
      for (const row of rows) {
        const list = map.get(key(row));
        if (list) list.push(value(row));
        else map.set(key(row), [value(row)]);
      }
      return map;
    };
    return {
      assignees: group(assignees, (link) => link.itemId, (link) => link.userId),
      assets: group(assets, (link) => link.itemId, (link) => link.assetId),
    };
  }

  private async resolveNames(links: ItemLinks): Promise<{
    users: Map<number, UserEntity>;
    assets: Map<number, AssetEntity>;
  }> {
    const userIds = [...new Set([...links.assignees.values()].flat())];
    const assetIds = [...new Set([...links.assets.values()].flat())];
    const [users, assets] = await Promise.all([
      userIds.length ? this.users.find({ where: { id: In(userIds) } }) : Promise.resolve([]),
      assetIds.length ? this.assets.find({ where: { id: In(assetIds) } }) : Promise.resolve([]),
    ]);
    return {
      users: new Map(users.map((user) => [user.id, user])),
      assets: new Map(assets.map((asset) => [asset.id, asset])),
    };
  }

  /** One row with its links resolved to names, in a stable order. */
  private async present(row: ProjectAgendaItemEntity, scoped = true): Promise<AgendaItemView> {
    const links = await this.linksFor(scoped, [row.id]);
    return this.toView(row, links, await this.resolveNames(links));
  }

  private toView(
    row: ProjectAgendaItemEntity,
    links: ItemLinks,
    names: { users: Map<number, UserEntity>; assets: Map<number, AssetEntity> },
    now = new Date(),
  ): AgendaItemView {
    const assignees = (links.assignees.get(row.id) ?? [])
      .map((userId) => {
        const user = names.users.get(userId);
        return user ? { id: userId, name: user.displayName || user.username } : null;
      })
      .filter((link): link is AgendaLink => link != null)
      .sort((left, right) => left.name.localeCompare(right.name));
    const assets = (links.assets.get(row.id) ?? [])
      .map((assetId) => {
        const asset = names.assets.get(assetId);
        return asset ? { id: assetId, name: asset.name } : null;
      })
      .filter((link): link is AgendaLink => link != null)
      .sort((left, right) => left.name.localeCompare(right.name));
    const closed = AGENDA_CLOSED_STATUSES.includes(row.status);
    return {
      id: row.id,
      projectId: row.projectId,
      kind: row.kind,
      title: row.title,
      description: row.description,
      priority: row.priority,
      status: row.status,
      assignees,
      dueAt: row.dueAt,
      startsAt: row.startsAt,
      assets,
      cveId: row.cveId,
      createdByUserId: row.createdByUserId ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      overdue: !closed && row.dueAt != null && new Date(row.dueAt).getTime() < now.getTime(),
    };
  }

  private buildSummary(rows: ProjectAgendaItemEntity[], now = new Date()): AgendaSummary {
    const summary: AgendaSummary = {
      total: rows.length,
      open: 0,
      overdue: 0,
      dueThisWeek: 0,
      done: 0,
      cancelled: 0,
      blocked: 0,
      completionRate: 0,
      nextDueAt: null,
      byKind: {},
      byStatus: {},
      byPriority: {},
    };
    const horizon = now.getTime() + WEEK_MS;
    for (const row of rows) {
      const closed = AGENDA_CLOSED_STATUSES.includes(row.status);
      summary.byStatus[row.status] = (summary.byStatus[row.status] ?? 0) + 1;
      summary.byKind[row.kind] = (summary.byKind[row.kind] ?? 0) + 1;
      summary.byPriority[row.priority] = (summary.byPriority[row.priority] ?? 0) + 1;
      if (row.status === 'done') summary.done += 1;
      if (row.status === 'cancelled') summary.cancelled += 1;
      if (row.status === 'blocked') summary.blocked += 1;
      if (closed) continue;
      summary.open += 1;
      if (!row.dueAt) continue;
      const due = new Date(row.dueAt).getTime();
      if (due < now.getTime()) {
        summary.overdue += 1;
      } else {
        if (due <= horizon) summary.dueThisWeek += 1;
        if (!summary.nextDueAt || due < new Date(summary.nextDueAt).getTime()) {
          summary.nextDueAt = row.dueAt;
        }
      }
    }
    const countable = summary.total - summary.cancelled;
    summary.completionRate = countable > 0 ? Math.round((summary.done / countable) * 100) : 0;
    return summary;
  }

  private async requireProject(viewer: ScopeViewer, projectId: number): Promise<{
    project: ProjectEntity;
    scoped: boolean;
  }> {
    // `projects` is written on the control plane, so the scoped lookup is tried
    // first and the control row is the fallback rather than a false 404.
    const scoped = await this.projects.findOne({ where: { id: projectId } });
    const project = scoped ?? await this.projectRecords.findOne({ where: { id: projectId } });
    if (!project) throw new NotFoundException(`Project ${projectId} not found`);
    if (viewer.role !== 'admin' && (viewer.workspaceId == null || viewer.workspaceId !== project.workspaceId)) {
      throw new ForbiddenException('This project belongs to another department');
    }
    return { project, scoped: scoped != null };
  }

  private assertWritable(project: ProjectEntity): void {
    if (project.status === 'archived') {
      throw new BadRequestException('An archived project keeps its agenda readable but refuses changes');
    }
  }

  /** Every id must be an asset of this project; duplicates collapse. */
  private async requireProjectAssets(project: ProjectEntity, ids?: number[] | null): Promise<number[]> {
    const wanted = [...new Set((ids ?? []).filter((id) => Number.isInteger(id) && id > 0))];
    if (!wanted.length) return [];
    const assets = await this.assets.find({ where: { id: In(wanted) } });
    const found = new Map(assets.map((asset) => [asset.id, asset]));
    for (const id of wanted) {
      const asset = found.get(id);
      if (!asset || asset.projectId !== project.id || asset.workspaceId !== project.workspaceId) {
        throw new BadRequestException(`Asset ${id} does not belong to this project`);
      }
    }
    return wanted;
  }

  /** Every id must be an active account that holds a membership here. */
  private async requireAssignees(project: ProjectEntity, ids?: number[] | null): Promise<number[]> {
    const wanted = [...new Set((ids ?? []).filter((id) => Number.isInteger(id) && id > 0))];
    if (!wanted.length) return [];
    const users = await this.users.find({ where: { id: In(wanted), isActive: true } });
    if (users.length !== wanted.length) {
      throw new BadRequestException('Every assignee must be an active account');
    }
    const allowed = await Promise.all(users.map(async (user) => {
      const memberships = await this.memberships.forUser(user.id);
      return memberships.some((row) => row.workspaceId === project.workspaceId) ? user.id : null;
    }));
    if (allowed.some((id) => id == null)) {
      throw new BadRequestException('Every assignee must be a member of this department');
    }
    return wanted;
  }

  private async requireCve(value?: string | null): Promise<string | null> {
    const cveId = (value || '').trim().toUpperCase();
    if (!cveId) return null;
    const found = await this.cves.findOne({ where: { cveId } });
    if (!found) throw new BadRequestException(`${cveId} is not in the vulnerability corpus`);
    return cveId;
  }

  /**
   * A date-only due date means "by the end of that day", so the item is not
   * overdue at 00:00 of the day it is due. A full timestamp is stored as sent.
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

  private assertWindow(startsAt: Date | null, dueAt: Date | null): void {
    if (startsAt && dueAt && startsAt.getTime() > dueAt.getTime()) {
      throw new BadRequestException('The start of the window cannot be after its due date');
    }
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
    itemId: number,
    metadata: Record<string, unknown>,
  ): Promise<void> {
    await this.audit.record({
      workspaceId: project.workspaceId,
      actorUserId: viewer.id,
      action,
      targetType: 'project',
      targetId: project.id,
      metadata: { ...metadata, agendaItemId: itemId },
    });
  }
}
