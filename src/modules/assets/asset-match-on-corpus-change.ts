import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { CORPUS_CHANGED, CorpusChangedEvent, DomainEvents } from '../../core/events/domain-events';
import { TenantDataSourceManager } from '../../core/tenancy/tenant-data-source.manager';
import { runWithTenant } from '../../core/tenancy/tenant-context';
import { AssetsService } from './assets.service';

/**
 * Layer 2 listens for corpus changes and re-matches.
 *
 * The corpus is global but findings live in each department schema, so the
 * re-match runs once per department inside its tenant context (ADR-0016).
 * Departments that still read the legacy tables are matched once at the end.
 */
@Injectable()
export class AssetMatchOnCorpusChange implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(AssetMatchOnCorpusChange.name);
  private unsubscribe: (() => void) | null = null;

  constructor(
    private readonly events: DomainEvents,
    private readonly assets: AssetsService,
    private readonly tenants: TenantDataSourceManager,
    @InjectRepository(WorkspaceEntity) private readonly workspaces: Repository<WorkspaceEntity>,
  ) {}

  onApplicationBootstrap(): void {
    this.unsubscribe = this.events.on(CORPUS_CHANGED, (event: CorpusChangedEvent) =>
      this.handleCorpusChanged(event),
    );
    this.logger.log('Subscribed to corpus.changed for automatic re-matching');
  }

  onApplicationShutdown(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  private async handleCorpusChanged(event: CorpusChangedEvent): Promise<void> {
    this.logger.log(
      `Corpus changed via ${event.source} (+${event.processed} CVEs), re-matching department assets`,
    );
    const workspaces = await this.workspaces.find({ select: { id: true, schemaName: true } });
    let matched = 0;
    let legacy = 0;
    for (const workspace of workspaces) {
      if (!workspace.schemaName) {
        legacy += 1;
        continue;
      }
      try {
        const dataSource = await this.tenants.forWorkspace(workspace.id);
        if (!dataSource) {
          legacy += 1;
          continue;
        }
        matched += await runWithTenant(
          { workspaceId: workspace.id, dataSource },
          () => this.assets.matchAll(),
        );
      } catch (error) {
        this.logger.warn(
          `Re-match failed for department ${workspace.id}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
    if (legacy) matched += await this.assets.matchAll();
    this.logger.log(`Re-matched ${matched} asset findings across ${workspaces.length} department(s)`);
  }
}
