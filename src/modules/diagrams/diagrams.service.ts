import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Repository } from 'typeorm';
import { DiagramEntity } from '../../core/entities/diagram.entity';
import { DiagramViewEntity } from '../../core/entities/diagram-view.entity';
import { TopologyService, TopologyTree } from '../topology/topology.service';

export interface DiagramStats {
  id: number;
  name: string;
  published: boolean;
  publicId: string | null;
  totalViews: number;
  firstViewedAt: Date | null;
  lastViewedAt: Date | null;
  daily: Array<{ day: string; views: number }>;
}

export interface SaveDiagramDto {
  name?: string;
  data?: Record<string, unknown>;
}

export interface LiveVariable {
  name: string;
  counts: { critical: number; high: number; medium: number; low: number };
}

@Injectable()
export class DiagramsService {
  constructor(
    @InjectTenantRepository(DiagramEntity) private readonly repo: Repository<DiagramEntity>,
    @InjectTenantRepository(DiagramViewEntity) private readonly views: Repository<DiagramViewEntity>,
    private readonly topology: TopologyService,
  ) {}

  list(workspaceId?: number | null): Promise<DiagramEntity[]> {
    return this.repo
      .find({
        where: workspaceId != null ? { workspaceId } : {},
        select: [
          'id',
          'name',
          'publicId',
          'published',
          'views',
          'lastViewedAt',
          'sharePasswordHash',
          'createdAt',
          'updatedAt',
        ],
        order: { updatedAt: 'DESC' },
      })
      .then((rows) => rows.map((d) => this.stripSecret(d)));
  }

  private async findOrFail(id: number, workspaceId?: number | null): Promise<DiagramEntity> {
    const diagram = await this.repo.findOne({ where: workspaceId != null ? { id, workspaceId } : { id } });
    if (!diagram) {
      throw new NotFoundException(`Diagram ${id} not found`);
    }
    return diagram;
  }

  /** Never leak the password hash: drop it and expose only the flag. */
  private stripSecret(diagram: DiagramEntity): DiagramEntity {
    const { sharePasswordHash, ...rest } = diagram;
    return { ...rest, passwordProtected: sharePasswordHash != null };
  }

  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');
    return `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`;
  }

  private checkPassword(password: string, stored: string): boolean {
    const [algo, salt, hash] = stored.split('$');
    if (algo !== 'scrypt' || !salt || !hash) return false;
    try {
      const derived = scryptSync(password, salt, 64);
      const expected = Buffer.from(hash, 'hex');
      return derived.length === expected.length && timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  async get(id: number, workspaceId?: number | null): Promise<DiagramEntity> {
    return this.stripSecret(await this.findOrFail(id, workspaceId));
  }

  create(dto: SaveDiagramDto, workspaceId?: number | null): Promise<DiagramEntity> {
    const name = (dto.name ?? '').trim() || 'Untitled';
    return this.repo
      .save(this.repo.create({ name, data: dto.data ?? {}, publicId: null, published: false, workspaceId: workspaceId ?? null }))
      .then((d) => this.stripSecret(d));
  }

  async update(id: number, dto: SaveDiagramDto, workspaceId?: number | null): Promise<DiagramEntity> {
    const diagram = await this.findOrFail(id, workspaceId);
    if (dto.name !== undefined) {
      const name = (dto.name ?? '').trim();
      if (name) diagram.name = name;
    }
    if (dto.data !== undefined) {
      diagram.data = dto.data;
    }
    return this.stripSecret(await this.repo.save(diagram));
  }

  async remove(id: number, workspaceId?: number | null): Promise<void> {
    const result = await this.repo.delete(workspaceId != null ? { id, workspaceId } : { id });
    if (!result.affected) {
      throw new NotFoundException(`Diagram ${id} not found`);
    }
  }

  async publish(id: number, workspaceId?: number | null): Promise<DiagramEntity> {
    const diagram = await this.findOrFail(id, workspaceId);
    if (!diagram.publicId) {
      diagram.publicId = randomBytes(8).toString('hex');
    }
    diagram.published = true;
    return this.stripSecret(await this.repo.save(diagram));
  }

  async unpublish(id: number, workspaceId?: number | null): Promise<DiagramEntity> {
    const diagram = await this.findOrFail(id, workspaceId);
    diagram.published = false;
    return this.stripSecret(await this.repo.save(diagram));
  }

  /** Set (or clear, when empty) the share-link password. */
  async setPassword(id: number, password?: string, workspaceId?: number | null): Promise<DiagramEntity> {
    const diagram = await this.findOrFail(id, workspaceId);
    const trimmed = (password ?? '').trim();
    diagram.sharePasswordHash = trimmed ? this.hashPassword(trimmed) : null;
    return this.stripSecret(await this.repo.save(diagram));
  }

  /** View statistics: totals plus a per-day breakdown for the chart. */
  async getStats(id: number, workspaceId?: number | null): Promise<DiagramStats> {
    const diagram = await this.get(id, workspaceId);
    const rows = await this.views
      .createQueryBuilder('v')
      .select(`to_char(v.viewed_at, 'YYYY-MM-DD')`, 'day')
      .addSelect('COUNT(*)::int', 'views')
      .where('v.diagram_id = :id', { id })
      .groupBy('day')
      .orderBy('day', 'ASC')
      .getRawMany();
    const first = await this.views.findOne({ where: { diagramId: id }, order: { viewedAt: 'ASC' } });
    return {
      id: diagram.id,
      name: diagram.name,
      published: diagram.published,
      publicId: diagram.publicId,
      totalViews: diagram.views,
      firstViewedAt: first?.viewedAt ?? null,
      lastViewedAt: diagram.lastViewedAt,
      daily: rows.map((row) => ({ day: row.day, views: Number(row.views) })),
    };
  }

  /** Count one view against the public link, deduped per viewer within an hour. */
  private async registerView(diagram: DiagramEntity, viewer?: string): Promise<void> {
    if (viewer) {
      const recent = await this.views.findOne({
        where: { diagramId: diagram.id, viewer },
        order: { viewedAt: 'DESC' },
      });
      if (recent && recent.viewedAt.getTime() > Date.now() - 3_600_000) {
        return;
      }
    }
    const now = new Date();
    await this.views.save(this.views.create({ diagramId: diagram.id, viewer: viewer ?? null, viewedAt: now }));
    await this.repo.update(diagram.id, { views: () => '"views" + 1', lastViewedAt: now });
  }

  buildVariableIndex(tree: TopologyTree): Map<string, LiveVariable> {
    const index = new Map<string, LiveVariable>();
    for (const container of tree.containers ?? []) {
      const serviceCounts: LiveVariable['counts'][] = [];
      for (const service of container.services ?? []) {
        const taskCounts: LiveVariable['counts'][] = [];
        for (const task of service.tasks ?? []) {
          const counts = this.sumAssets(task.assets);
          index.set(`task:${task.id}`, { name: task.name, counts });
          taskCounts.push(counts);
        }
        const counts = this.merge([...taskCounts, this.sumAssets(service.assets)]);
        index.set(`service:${service.id}`, { name: service.name, counts });
        serviceCounts.push(counts);
      }
      index.set(`container:${container.id}`, { name: container.name, counts: this.merge(serviceCounts) });
    }
    return index;
  }

  private sumAssets(assets: TopologyTree['containers'][number]['services'][number]['assets']): LiveVariable['counts'] {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const asset of assets ?? []) {
      const by = (asset.assessment && asset.assessment.bySeverity) || {};
      counts.critical += by.critical || 0;
      counts.high += by.high || 0;
      counts.medium += by.medium || 0;
      counts.low += by.low || 0;
    }
    return counts;
  }

  private merge(list: LiveVariable['counts'][]): LiveVariable['counts'] {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const c of list) {
      counts.critical += c.critical;
      counts.high += c.high;
      counts.medium += c.medium;
      counts.low += c.low;
    }
    return counts;
  }

  async findPublished(publicId: string): Promise<DiagramEntity> {
    const diagram = await this.repo.findOne({ where: { publicId, published: true } });
    if (!diagram) {
      throw new NotFoundException('This design is not published or was deactivated');
    }
    return diagram;
  }

  /** Public payload: the diagram plus live variable details for its referenced nodes. */
  async publicPayload(
    publicId: string,
    viewer?: string,
    password?: string,
  ): Promise<{
    name: string;
    data: Record<string, unknown>;
    variables: Record<string, LiveVariable>;
  }> {
    const diagram = await this.findPublished(publicId);
    if (diagram.sharePasswordHash) {
      if (!password || !this.checkPassword(password, diagram.sharePasswordHash)) {
        throw new UnauthorizedException({ message: 'Share password required or incorrect', protected: true });
      }
    }
    await this.registerView(diagram, viewer);
    const tree = await this.topology.getTree();
    const index = this.buildVariableIndex(tree);
    const data = (diagram.data ?? {}) as { nodes?: Array<{ id: string; kind?: string; refId?: number | null }> };
    const variables: Record<string, LiveVariable> = {};
    for (const node of data.nodes ?? []) {
      if (node.refId != null && node.kind && node.kind !== 'shape' && node.kind !== 'image') {
        const variable = index.get(`${node.kind}:${node.refId}`);
        if (variable) variables[node.id] = variable;
      }
    }
    return { name: diagram.name, data: diagram.data, variables };
  }
}
