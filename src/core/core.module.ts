import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SyncRunEntity } from './entities/sync-run.entity';
import { DomainEvents } from './events/domain-events';
import { SyncRunService } from './sync/sync-run.service';

/**
 * Global so the event bus and the run ledger can be injected anywhere without every
 * feature module re-exporting them. Core holds cross-cutting infrastructure only —
 * shared entities, the event bus, and the ingestion run ledger — no feature logic.
 */
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([SyncRunEntity])],
  providers: [DomainEvents, SyncRunService],
  exports: [DomainEvents, SyncRunService],
})
export class CoreModule {}