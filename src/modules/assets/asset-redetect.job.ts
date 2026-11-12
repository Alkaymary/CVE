import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { TenantDataSourceManager } from '../../core/tenancy/tenant-data-source.manager';
import { runWithTenant } from '../../core/tenancy/tenant-context';
import { AssetsService } from './assets.service';

/**
 * Periodic re-detection, one department at a time (ADR-0016).
 *
 * Detection writes technologies and findings into the department schema, so the
 * pass must run inside that department's context; a single pass over the control
 * tables would keep re-scanning the legacy copy.
 */
@Injectable()
export class AssetRedetectJob {
  private readonly logger = new Logger(AssetRedetectJob.name);
  private running = false;

  constructor(
    private readonly assets: AssetsService,
    private readonly tenants: TenantDataSourceManager,
    @InjectRepository(WorkspaceEntity) private readonly workspaces: Repository<WorkspaceEntity>,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async scheduledRedetect(): Promise<void> {
    if (this.running) {
      this.logger.warn('Scheduled re-detect skipped: previous pass is still running');
      return;
    }
    this.running = true;
    const started = Date.now();
    try {
      const workspaces = await this.workspaces.find({ select: { id: true, schemaName: true } });
      let total = 0;
      let processed = 0;
      let legacy = 0;
      for (const workspace of workspaces) {
        if (!workspace.schemaName) {
          legacy += 1;
          continue;
        }
        const dataSource = await this.tenants.forWorkspace(workspace.id);
        if (!dataSource) {
          legacy += 1;
          continue;
        }
        const result = await runWithTenant(
          { workspaceId: workspace.id, dataSource },
          () => this.assets.redetectAll(),
        );
        total += result.total;
        processed += result.processed;
      }
      if (legacy) {
        const result = await this.assets.redetectAll();
        total += result.total;
        processed += result.processed;
      }
      const seconds = Math.round((Date.now() - started) / 1000);
      this.logger.log(`Scheduled re-detect: ${processed}/${total} assets in ${seconds}s`);
    } catch (error) {
      this.logger.error(
        `Scheduled re-detect failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.running = false;
    }
  }
}
