import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SyncRunEntity } from './entities/sync-run.entity';
import { AssetActivityEntity } from './entities/asset-activity.entity';
import { AssetActivityService } from './asset-activity/asset-activity.service';
import { DomainEvents } from './events/domain-events';
import { SyncRunService } from './sync/sync-run.service';

/**
 * Global so the event bus, ingestion ledger and asset audit writer can be injected
 * anywhere without feature modules re-exporting shared infrastructure.
 */
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([SyncRunEntity, AssetActivityEntity])],
  providers: [DomainEvents, SyncRunService, AssetActivityService],
  exports: [DomainEvents, SyncRunService, AssetActivityService],
})
export class CoreModule {}
