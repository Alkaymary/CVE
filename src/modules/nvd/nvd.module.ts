import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { ReferenceEntity } from '../../core/entities/reference.entity';
import { SyncStateEntity } from '../../core/entities/sync-state.entity';
import { NvdApiClient } from './nvd-api.client';
import { NvdSyncService } from './nvd-sync.service';
import { NvdController } from './nvd.controller';
import { SyncStateRepository } from './sync-state.repository';

/**
 * Layer 1. Deliberately imports no feature module: the corpus does not know that
 * assets exist. Downstream re-matching arrives as a `corpus.changed` event.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([CveEntity, CpeEntity, ReferenceEntity, SyncStateEntity]),
  ],
  controllers: [NvdController],
  providers: [NvdApiClient, NvdSyncService, SyncStateRepository],
  exports: [NvdSyncService],
})
export class NvdModule {}
