import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AppConfig } from '../../config/configuration';
import { WorkspaceEntity } from '../entities/workspace.entity';
import { TENANT_ENTITIES } from './tenant-entities';

/**
 * One DataSource per department schema (ADR-0016).
 *
 * Sources are created lazily on first use, capped at five connections each so a
 * noisy department cannot exhaust the shared pool, and evicted on shutdown.
 * A department without a schema keeps using the control DataSource, which is
 * what makes the rollout reversible one department at a time.
 */
@Injectable()
export class TenantDataSourceManager implements OnModuleDestroy {
  private readonly logger = new Logger(TenantDataSourceManager.name);
  private readonly sources = new Map<number, Promise<DataSource>>();

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(WorkspaceEntity) private readonly workspaces: Repository<WorkspaceEntity>,
  ) {}

  /**
   * Returns null when a department reads the control tables: routing is switched
   * off, or the department has no schema. Callers treat null as the legacy path,
   * so the gate is applied once here for requests and background jobs alike.
   */
  async forWorkspace(workspaceId: number): Promise<DataSource | null> {
    if (this.config.get<boolean>('tenancy.schemaRouting') !== true) return null;
    const cached = this.sources.get(workspaceId);
    if (cached) return cached;
    const workspace = await this.workspaces.findOne({
      where: { id: workspaceId },
      select: { id: true, schemaName: true },
    });
    if (!workspace?.schemaName) return null;
    const created = this.build(workspace.schemaName);
    this.sources.set(workspaceId, created);
    try {
      return await created;
    } catch (error) {
      this.sources.delete(workspaceId);
      this.logger.error(
        `Cannot open the data source for ${workspace.schemaName}: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw error;
    }
  }

  /** Drops a cached source, used after a schema is moved or removed. */
  async evict(workspaceId: number): Promise<void> {
    const cached = this.sources.get(workspaceId);
    this.sources.delete(workspaceId);
    if (!cached) return;
    try {
      const source = await cached;
      if (source.isInitialized) await source.destroy();
    } catch {
      /* a failed source has nothing to close */
    }
  }

  async onModuleDestroy(): Promise<void> {
    await Promise.all([...this.sources.keys()].map((id) => this.evict(id)));
  }

  private async build(schemaName: string): Promise<DataSource> {
    const db = this.config.getOrThrow<AppConfig['db']>('db');
    const source = new DataSource({
      type: 'postgres',
      host: db.host,
      port: db.port,
      username: db.user,
      password: db.password,
      database: db.name,
      schema: schemaName,
      entities: TENANT_ENTITIES,
      synchronize: false,
      logging: false,
      extra: { max: 5 },
    });
    await source.initialize();
    return source;
  }
}
