import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { WorkspaceProvisionerService } from './workspace-provisioner.service';
import { AuditService } from '../audit/audit.service';
import { AuditEventService } from '../audit/audit-event.service';
import { TenantDataSourceManager } from '../../core/tenancy/tenant-data-source.manager';

export interface WorkspaceView {
  id: number;
  name: string;
  slug: string;
  isDefault: boolean;
  status: 'active' | 'suspended' | 'archived';
  userCount: number;
  assetCount: number;
  databaseName: string | null;
  schemaName: string | null;
  logoDataUrl: string | null;
  provisionStatus: 'pending' | 'provisioning' | 'ready' | 'failed';
  provisionedAt: Date | null;
  provisionError: string | null;
  createdAt: Date;
}

export interface WorkspaceOverview extends WorkspaceView {
  findings: number;
  openFindings: number;
  criticalOpen: number;
  lastActivityAt: Date | null;
}

export interface WorkspaceViewer {
  id: number;
  role?: string | null;
  workspaceId?: number | null;
  /** Every department the account holds a membership in (ADR-0014). */
  workspaceIds?: number[];
}

@Injectable()
export class WorkspacesService implements OnModuleInit {
  constructor(
    @InjectRepository(WorkspaceEntity) private readonly repo: Repository<WorkspaceEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(AssetEntity) private readonly assets: Repository<AssetEntity>,
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
    private readonly provisioner: WorkspaceProvisionerService,
    private readonly audit: AuditService,
    private readonly events: AuditEventService,
    private readonly tenantSources: TenantDataSourceManager,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.repo.count();
    if (count === 0) {
      const name = (this.config.get<string>('workspace.defaultName') || '').trim() || 'International Smart Card QI';
      await this.repo.save(this.repo.create({ name, slug: await this.uniqueSlug(name), isDefault: true }));
    } else {
      const hasDefault = await this.repo.findOne({ where: { isDefault: true } });
      if (!hasDefault) {
        const first = await this.repo.find({ order: { id: 'ASC' }, take: 1 });
        if (first[0]) await this.repo.update(first[0].id, { isDefault: true });
      }
    }
    await this.provisioner.ensureFindingAlertColumns().catch(() => undefined);
  }

  async defaultId(): Promise<number> {
    const row = await this.repo.findOne({ where: { isDefault: true } })
      ?? (await this.repo.find({ order: { id: 'ASC' }, take: 1 }))[0];
    if (!row) throw new NotFoundException('No workspace is configured');
    return row.id;
  }

  async exists(id: number): Promise<boolean> {
    return Boolean(await this.repo.findOne({ where: { id }, select: { id: true } }));
  }

  async list(viewer: WorkspaceViewer): Promise<WorkspaceView[]> {
    const membershipIds = viewer.workspaceIds?.length ? viewer.workspaceIds : null;
    const rows = viewer.role === 'admin'
      ? await this.repo.find({ order: { id: 'ASC' } })
      : membershipIds
        ? await this.repo.find({ where: { id: In(membershipIds) }, order: { id: 'ASC' } })
        : viewer.workspaceId
          ? await this.repo.find({ where: { id: viewer.workspaceId }, order: { id: 'ASC' } })
          : [];
    return Promise.all(rows.map((row) => this.toView(row)));
  }

  private async toView(row: WorkspaceEntity): Promise<WorkspaceView> {
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      isDefault: row.isDefault,
      status: row.status ?? 'active',
      userCount: await this.membershipCount(row.id),
      assetCount: await this.assetCount(row.id),
      databaseName: row.databaseName ?? null,
      schemaName: row.schemaName ?? null,
      logoDataUrl: row.logoDataUrl ?? null,
      provisionStatus: row.provisionStatus ?? 'pending',
      provisionedAt: row.provisionedAt ?? null,
      provisionError: row.provisionError ?? null,
      createdAt: row.createdAt,
    };
  }

  /**
   * Department lifecycle (ADR-0015). Suspended and archived are read-only, never
   * destructive: assets, findings and audit rows stay intact.
   */
  async setStatus(
    id: number,
    status: 'active' | 'suspended' | 'archived',
    actor: { id: number; username: string; role: string },
    reason?: string,
  ): Promise<WorkspaceView> {
    const workspace = await this.repo.findOne({ where: { id } });
    if (!workspace) throw new NotFoundException(`Workspace ${id} not found`);
    const current = workspace.status ?? 'active';
    if (current === status) return this.toView(workspace);
    const allowed: Record<string, string[]> = {
      active: ['suspended', 'archived'],
      suspended: ['active', 'archived'],
      archived: ['active'],
    };
    if (!(allowed[current] ?? []).includes(status)) {
      throw new BadRequestException(`A department cannot move from ${current} to ${status}`);
    }
    if (workspace.isDefault && status !== 'active') {
      throw new BadRequestException('The default department must stay active');
    }
    workspace.status = status;
    workspace.statusChangedAt = new Date();
    const saved = await this.repo.save(workspace);
    await this.audit.record({
      workspaceId: id,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: `workspace.${status}`,
      targetType: 'workspace',
      targetId: id,
      reason: reason?.trim() || null,
    });
    return this.toView(saved);
  }

  /** Active members, not just accounts whose home department is this one. */
  private async membershipCount(workspaceId: number): Promise<number> {
    const rows = await this.dataSource.query(
      `SELECT COUNT(*)::int AS count FROM memberships WHERE workspace_id = $1 AND is_active`,
      [workspaceId],
    );
    return Number(rows?.[0]?.count ?? 0);
  }

  async overview(): Promise<WorkspaceOverview[]> {
    const workspaces = await this.list({ id: 0, role: 'admin' });
    return Promise.all(workspaces.map(async (workspace) => {
      const schema = workspace.schemaName;
      const assets = schema ? `"${schema}".assets` : 'public.assets';
      const vulns = schema ? `"${schema}".asset_vulns` : 'public.asset_vulns';
      const activity = schema ? `"${schema}".asset_activity` : 'public.asset_activity';
      const scope = schema ? 'TRUE' : 'a.workspace_id = $1';
      const params = schema ? [] : [workspace.id];
      const [findings, openFindings, criticalOpen, last] = await Promise.all([
        this.dataSource.query(
          `SELECT COUNT(*)::int AS count FROM ${vulns} av JOIN ${assets} a ON a.id = av.asset_id WHERE ${scope}`,
          params,
        ),
        this.dataSource.query(
          `SELECT COUNT(*)::int AS count FROM ${vulns} av JOIN ${assets} a ON a.id = av.asset_id WHERE ${scope} AND av.status IN ('open', 'triaged')`,
          params,
        ),
        this.dataSource.query(
          `SELECT COUNT(*)::int AS count FROM ${vulns} av JOIN ${assets} a ON a.id = av.asset_id JOIN public.cves c ON c.id = av.cve_id WHERE ${scope} AND av.status IN ('open', 'triaged') AND c.severity = 'CRITICAL'`,
          params,
        ),
        this.dataSource.query(
          `SELECT MAX(aa.occurred_at) AS last FROM ${activity} aa JOIN ${assets} a ON a.id = aa.asset_id WHERE ${scope}`,
          params,
        ),
      ]);
      return {
        ...workspace,
        findings: Number(findings?.[0]?.count ?? 0),
        openFindings: Number(openFindings?.[0]?.count ?? 0),
        criticalOpen: Number(criticalOpen?.[0]?.count ?? 0),
        lastActivityAt: last?.[0]?.last ? new Date(last[0].last) : null,
      };
    }));
  }

  /**
   * Counts one department's live assets. Prefer the department schema; also
   * include public.assets rows still tagged with this workspace_id that never
   * landed in the schema (orphan writes without a tenant context).
   */
  private async assetCount(workspaceId: number): Promise<number> {
    const workspace = await this.repo.findOne({ where: { id: workspaceId }, select: { id: true, schemaName: true } });
    if (!workspace?.schemaName) {
      const rows = await this.dataSource.query(
        `SELECT COUNT(*)::int AS count FROM public.assets WHERE workspace_id = $1`,
        [workspaceId],
      );
      return Number(rows?.[0]?.count ?? 0);
    }
    const rows = await this.dataSource.query(
      `SELECT COUNT(*)::int AS count FROM (
          SELECT id FROM "${workspace.schemaName}".assets
          UNION
          SELECT id FROM public.assets WHERE workspace_id = $1
        ) live`,
      [workspaceId],
    );
    return Number(rows?.[0]?.count ?? 0);
  }

  /**
   * Asset inventory for the console structure view. Schema rows win on id
   * collision; public-only orphans for this workspace stay visible.
   */
  private async liveAssetRows(workspaceId: number, schemaName: string | null): Promise<Array<{
    id: number;
    name: string;
    url: string | null;
    service_id: number | null;
    task_id: number | null;
  }>> {
    if (!schemaName) {
      return this.dataSource.query(
        `SELECT id, name, url, service_id, task_id
           FROM public.assets
          WHERE workspace_id = $1
          ORDER BY name`,
        [workspaceId],
      );
    }
    return this.dataSource.query(
      `SELECT DISTINCT ON (id) id, name, url, service_id, task_id
         FROM (
           SELECT id, name, url, service_id, task_id, 0 AS prefer
             FROM "${schemaName}".assets
           UNION ALL
           SELECT id, name, url, service_id, task_id, 1 AS prefer
             FROM public.assets
            WHERE workspace_id = $1
         ) live
        ORDER BY id, prefer ASC`,
      [workspaceId],
    );
  }

  async provision(id: number): Promise<WorkspaceView> {
    const workspace = await this.repo.findOne({ where: { id } });
    if (!workspace) throw new NotFoundException(`Workspace ${id} not found`);
    workspace.provisionStatus = 'provisioning';
    workspace.provisionError = null;
    await this.repo.save(workspace);
    const result = await this.provisioner.provision(id);
    workspace.provisionStatus = result.status;
    workspace.schemaName = result.status === 'ready' ? result.schemaName : workspace.schemaName;
    workspace.provisionedAt = result.status === 'ready' ? new Date() : workspace.provisionedAt;
    workspace.provisionError = result.error ?? null;
    await this.repo.save(workspace);
    const [userCount, assetCount] = await Promise.all([
      this.membershipCount(id),
      this.assetCount(id),
    ]);
    return {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      isDefault: workspace.isDefault,
      status: workspace.status ?? 'active',
      userCount,
      assetCount,
      databaseName: workspace.databaseName,
      schemaName: workspace.schemaName ?? null,
      logoDataUrl: workspace.logoDataUrl ?? null,
      provisionStatus: workspace.provisionStatus,
      provisionedAt: workspace.provisionedAt,
      provisionError: workspace.provisionError,
      createdAt: workspace.createdAt,
    };
  }

  /** Stores the business contact details captured at signup. Never touches assets. */
  async setBusiness(
    id: number,
    input: { address?: string | null; website?: string | null; phone?: string | null },
  ): Promise<void> {
    const row = await this.repo.findOne({ where: { id }, select: { id: true } });
    if (!row) throw new NotFoundException(`Workspace ${id} not found`);
    await this.repo.update(id, {
      address: input.address ?? null,
      website: input.website ?? null,
      phone: input.phone ?? null,
    });
  }

  /** Stores a small uploaded logo; `null` clears it. */
  async setLogo(
    id: number,
    logo: string | null | undefined,
    actor: { id: number; username: string; role: string },
  ): Promise<WorkspaceView> {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Workspace ${id} not found`);
    // A department manager may brand its own department; the platform may brand any.
    if (actor.role !== 'admin') {
      const allowed = await this.dataSource.query(
        "SELECT 1 FROM memberships WHERE user_id = $1 AND workspace_id = $2 AND is_active AND role = 'manager'",
        [actor.id, id],
      );
      if (!allowed.length) throw new ForbiddenException('Only a department manager can change this logo');
    }
    const clean = (logo ?? '').trim();
    if (clean) {
      if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(clean)) {
        throw new BadRequestException('Logo must be a PNG, JPEG or WebP data URL');
      }
      if (clean.length > 200_000) {
        throw new BadRequestException('Logo is too large (200 KB encoded maximum)');
      }
    }
    row.logoDataUrl = clean || null;
    const saved = await this.repo.save(row);
    await this.audit.record({
      workspaceId: id,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'workspace.logo',
      targetType: 'workspace',
      targetId: id,
      metadata: { cleared: !clean },
    });
    return this.toView(saved);
  }

  /**
   * Structural inventory of one department for the platform console: names and
   * nesting of containers, services and tasks, plus counts. It deliberately
   * returns no asset rows, no URLs and no findings, and every read is audited.
   */
  async structure(id: number, actor: { id: number; username: string; role: string }) {
    const workspace = await this.repo.findOne({ where: { id }, select: { id: true, name: true, schemaName: true } });
    if (!workspace) throw new NotFoundException(`Workspace ${id} not found`);

    const source = await this.tenantSources.forWorkspace(id);
    const schema = source ? workspace.schemaName : null;
    const table = (name: string) => (schema ? `"${schema}".${name}` : `public.${name}`);
    const scope = schema ? '' : 'WHERE workspace_id = $1';
    const params = schema ? [] : [id];

    const [containers, services, tasks, assetRows, severityRows] = await Promise.all([
      this.dataSource.query(`SELECT id, name FROM ${table('containers')} ${scope} ORDER BY name`, params),
      this.dataSource.query(`SELECT id, name, container_id FROM ${table('services')} ${scope} ORDER BY name`, params),
      this.dataSource.query(`SELECT id, name, service_id FROM ${table('tasks')} ${scope} ORDER BY name`, params),
      this.liveAssetRows(id, schema),
      // Open findings per asset and severity, joined to the shared corpus.
      // Include public orphan findings when the schema path is used.
      this.dataSource.query(
        schema
          ? `SELECT av.asset_id, LOWER(c.severity) AS severity, COUNT(*)::int AS count
               FROM (
                 SELECT asset_id, cve_id, status FROM "${schema}".asset_vulns
                 UNION ALL
                 SELECT av.asset_id, av.cve_id, av.status
                   FROM public.asset_vulns av
                   JOIN public.assets a ON a.id = av.asset_id
                  WHERE a.workspace_id = $1
                    AND NOT EXISTS (
                      SELECT 1 FROM "${schema}".asset_vulns s WHERE s.asset_id = av.asset_id AND s.cve_id = av.cve_id
                    )
               ) av
               JOIN public.cves c ON c.id = av.cve_id
              WHERE av.status IN ('open', 'triaged')
              GROUP BY av.asset_id, LOWER(c.severity)`
          : `SELECT av.asset_id, LOWER(c.severity) AS severity, COUNT(*)::int AS count
               FROM public.asset_vulns av
               JOIN public.assets a ON a.id = av.asset_id
               JOIN public.cves c ON c.id = av.cve_id
              WHERE a.workspace_id = $1 AND av.status IN ('open', 'triaged')
              GROUP BY av.asset_id, LOWER(c.severity)`,
        [id],
      ),
    ]);
    const assetTotal = [{ count: assetRows.length }];

    const emptySeverity = () => ({ critical: 0, high: 0, medium: 0, low: 0 });
    const severityByAsset = new Map<number, ReturnType<typeof emptySeverity>>();
    for (const row of severityRows) {
      const bucket = severityByAsset.get(Number(row.asset_id)) ?? emptySeverity();
      const severity = String(row.severity || '').toLowerCase();
      const count = Number(row.count ?? 0);
      if (severity === 'critical') bucket.critical += count;
      else if (severity === 'high') bucket.high += count;
      else if (severity === 'medium') bucket.medium += count;
      else bucket.low += count;
      severityByAsset.set(Number(row.asset_id), bucket);
    }

    const hostOf = (url: string | null) => {
      if (!url) return null;
      try { return new URL(url).host; } catch { return null; }
    };

    const taskIds = new Set(tasks.map((task: { id: number }) => Number(task.id)));
    const serviceIds = new Set(services.map((service: { id: number }) => Number(service.id)));
    const assetsByTask = new Map<number, unknown[]>();
    const assetsByService = new Map<number, unknown[]>();
    const unassignedAssets: unknown[] = [];
    for (const asset of assetRows) {
      const id = Number(asset.id);
      const entry = {
        id,
        name: String(asset.name),
        host: hostOf(asset.url),
        severity: severityByAsset.get(id) ?? emptySeverity(),
      };
      const taskId = asset.task_id == null ? null : Number(asset.task_id);
      const serviceId = asset.service_id == null ? null : Number(asset.service_id);
      // Placement pointing at a missing topology node must still appear as unassigned.
      if (taskId != null && taskIds.has(taskId)) {
        const list = assetsByTask.get(taskId) ?? [];
        list.push(entry);
        assetsByTask.set(taskId, list);
        continue;
      }
      if (serviceId != null && serviceIds.has(serviceId)) {
        const list = assetsByService.get(serviceId) ?? [];
        list.push(entry);
        assetsByService.set(serviceId, list);
        continue;
      }
      unassignedAssets.push(entry);
    }

    const sumSeverity = (groups: { severity: ReturnType<typeof emptySeverity> }[]) => groups.reduce((acc, item) => ({
      critical: acc.critical + item.severity.critical,
      high: acc.high + item.severity.high,
      medium: acc.medium + item.severity.medium,
      low: acc.low + item.severity.low,
    }), emptySeverity());

    const tasksByService = new Map<number, unknown[]>();
    const unassignedTasks: unknown[] = [];
    for (const task of tasks) {
      const taskAssets = (assetsByTask.get(Number(task.id)) ?? []) as { severity: ReturnType<typeof emptySeverity> }[];
      const entry = {
        id: Number(task.id),
        name: String(task.name),
        assets: taskAssets.length,
        assetList: taskAssets,
        severity: sumSeverity(taskAssets),
      };
      if (task.service_id == null) {
        unassignedTasks.push(entry);
        continue;
      }
      const list = tasksByService.get(Number(task.service_id)) ?? [];
      list.push(entry);
      tasksByService.set(Number(task.service_id), list);
    }

    const servicesByContainer = new Map<number, unknown[]>();
    const unassignedServices: unknown[] = [];
    for (const service of services) {
      const serviceTasks = (tasksByService.get(Number(service.id)) ?? []) as {
        severity: ReturnType<typeof emptySeverity>;
      }[];
      const directAssets = (assetsByService.get(Number(service.id)) ?? []) as {
        severity: ReturnType<typeof emptySeverity>;
      }[];
      const entry = {
        id: Number(service.id),
        name: String(service.name),
        tasks: serviceTasks,
        taskCount: serviceTasks.length,
        assetList: directAssets,
        // A service owns its direct assets plus everything under its tasks.
        assets: directAssets.length + serviceTasks.reduce((sum, task) => sum + (task as { assets?: number }).assets!, 0),
        severity: sumSeverity([...directAssets, ...serviceTasks]),
      };
      if (service.container_id == null) {
        unassignedServices.push(entry);
        continue;
      }
      const list = servicesByContainer.get(Number(service.container_id)) ?? [];
      list.push(entry);
      servicesByContainer.set(Number(service.container_id), list);
    }

    await this.audit.record({
      workspaceId: id,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'console.inspect',
      targetType: 'workspace',
      targetId: id,
      metadata: { section: 'structure' },
    });

    return {
      provisioned: Boolean(source),
      counts: {
        containers: containers.length,
        services: services.length,
        tasks: tasks.length,
        assets: Number(assetTotal?.[0]?.count ?? 0),
      },
      containers: containers.map((container: { id: number; name: string }) => {
        const list = (servicesByContainer.get(Number(container.id)) ?? []) as {
          taskCount: number;
          assets: number;
          severity: ReturnType<typeof emptySeverity>;
        }[];
        return {
          id: Number(container.id),
          name: String(container.name),
          services: list,
          serviceCount: list.length,
          taskCount: list.reduce((sum, service) => sum + service.taskCount, 0),
          assets: list.reduce((sum, service) => sum + service.assets, 0),
          severity: sumSeverity(list),
        };
      }),
      unassigned: { services: unassignedServices, tasks: unassignedTasks, assets: unassignedAssets },
    };
  }

  /**
   * Phase 2 dossier: identity, domain activity, chained mutations and reads
   * that touched this asset in this department.
   */
  async assetAudit(
    workspaceId: number,
    assetId: number,
    actor: { id: number; username: string; role: string },
  ) {
    const workspace = await this.repo.findOne({
      where: { id: workspaceId },
      select: { id: true, name: true, schemaName: true },
    });
    if (!workspace) throw new NotFoundException(`Workspace ${workspaceId} not found`);

    const source = await this.tenantSources.forWorkspace(workspaceId);
    const schema = source ? workspace.schemaName : null;
    const table = (name: string) => (schema ? `"${schema}".${name}` : `public.${name}`);
    // Schema first, then public orphan fallback for the same workspace.
    const assets = schema
      ? await this.dataSource.query(
        `SELECT id, name, url, status, criticality FROM (
            SELECT id, name, url, status, criticality, 0 AS prefer FROM "${schema}".assets WHERE id = $1
            UNION ALL
            SELECT id, name, url, status, criticality, 1 AS prefer
              FROM public.assets WHERE id = $1 AND workspace_id = $2
          ) live
          ORDER BY prefer ASC
          LIMIT 1`,
        [assetId, workspaceId],
      )
      : await this.dataSource.query(
        `SELECT id, name, url, status, criticality FROM public.assets WHERE id = $1 AND workspace_id = $2`,
        [assetId, workspaceId],
      );
    const asset = assets?.[0];
    if (!asset) throw new NotFoundException(`Asset ${assetId} not found`);

    let activity: Array<Record<string, unknown>> = [];
    try {
      activity = await this.dataSource.query(
        `SELECT id, asset_id AS "assetId", asset_name AS "assetName", category, action, outcome,
                details, reference_id AS "referenceId", occurred_at AS "occurredAt"
           FROM ${table('asset_activity')}
          WHERE asset_id = $1
          ORDER BY id DESC
          LIMIT 200`,
        [assetId],
      );
    } catch {
      activity = [];
    }

    const hostOf = (url: string | null) => {
      if (!url) return null;
      try { return new URL(String(url)).host; } catch { return null; }
    };

    const [actions, reads] = await Promise.all([
      this.events.list({
        workspaceId,
        assetId,
        integrity: 'chained',
        limit: 200,
      }),
      this.events.list({
        workspaceId,
        assetId,
        integrity: 'observed',
        limit: 200,
      }),
    ]);

    await this.audit.record({
      workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'console.inspect',
      targetType: 'asset',
      targetId: assetId,
      targetLabel: String(asset.name),
      outcome: 'success',
      summary: `${actor.username} opened the audit dossier for ${asset.name}`,
      metadata: { section: 'asset-audit' },
      ipAddress: null,
    });

    return {
      subject: {
        kind: 'asset' as const,
        id: Number(asset.id),
        name: String(asset.name),
        host: hostOf(asset.url ?? null),
        url: asset.url ?? null,
        status: asset.status ?? null,
        criticality: asset.criticality ?? null,
      },
      activity: activity ?? [],
      entries: actions.entries.map((row) => ({ ...row, action: row.eventName })),
      nextBefore: actions.nextBefore,
      reads: reads.entries.map((row) => ({
        ...row,
        method: row.httpMethod,
        path: row.requestPath,
        eventKey: row.eventName,
        status: row.httpStatus,
      })),
      nextReadBefore: reads.nextBefore,
    };
  }

  /**
   * Shareable, unique identifier (ADR-0018).
   *
   * ASCII names become a clean slug; anything else (Arabic names, symbols) falls back to
   * a short random token, and a collision appends a random suffix rather than a counter,
   * so slugs cannot be enumerated.
   */
  private async uniqueSlug(name: string): Promise<string> {
    const base = (name || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
    const candidate = base || `ws-${randomBytes(4).toString('hex')}`;
    const taken = await this.repo.findOne({ where: { slug: candidate }, select: { id: true } });
    return taken ? `${candidate}-${randomBytes(2).toString('hex')}` : candidate;
  }

  async create(name: string): Promise<WorkspaceView> {
    const clean = (name || '').trim();
    if (!clean) throw new BadRequestException('Workspace name is required');
    if (clean.length > 120) throw new BadRequestException('Workspace name is too long');
    const existing = await this.repo.findOne({ where: { name: clean } });
    if (existing) throw new ConflictException('A workspace with this name already exists');
    const saved = await this.repo.save(this.repo.create({ name: clean, slug: await this.uniqueSlug(clean), isDefault: false }));
    return {
      id: saved.id,
      name: saved.name,
      slug: saved.slug,
      isDefault: saved.isDefault,
      status: saved.status ?? 'active',
      userCount: 0,
      assetCount: 0,
      databaseName: saved.databaseName ?? null,
      schemaName: saved.schemaName ?? null,
      logoDataUrl: saved.logoDataUrl ?? null,
      provisionStatus: saved.provisionStatus ?? 'pending',
      provisionedAt: saved.provisionedAt ?? null,
      provisionError: saved.provisionError ?? null,
      createdAt: saved.createdAt,
    };
  }

  async rename(id: number, name: string): Promise<WorkspaceView> {
    const clean = (name || '').trim();
    if (!clean) throw new BadRequestException('Workspace name is required');
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Workspace ${id} not found`);
    const clash = await this.repo.findOne({ where: { name: clean } });
    if (clash && clash.id !== id) throw new ConflictException('A workspace with this name already exists');
    row.name = clean;
    await this.repo.save(row);
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      isDefault: row.isDefault,
      status: row.status ?? 'active',
      userCount: await this.membershipCount(id),
      assetCount: await this.assetCount(id),
      databaseName: row.databaseName ?? null,
      schemaName: row.schemaName ?? null,
      logoDataUrl: row.logoDataUrl ?? null,
      provisionStatus: row.provisionStatus ?? 'pending',
      provisionedAt: row.provisionedAt ?? null,
      provisionError: row.provisionError ?? null,
      createdAt: row.createdAt,
    };
  }

  async remove(id: number): Promise<void> {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Workspace ${id} not found`);
    if (row.isDefault) throw new BadRequestException('The default workspace cannot be deleted');
    const [users, assets] = await Promise.all([
      this.membershipCount(id),
      this.assets.count({ where: { workspaceId: id } }),
    ]);
    if (users > 0 || assets > 0) {
      throw new BadRequestException('Move or delete this workspace\'s users and assets before deleting it');
    }
    if (row.schemaName) {
      await this.provisioner.dropSchema(row.schemaName);
      await this.tenantSources.evict(id);
    }
    await this.repo.delete(id);
  }
}
