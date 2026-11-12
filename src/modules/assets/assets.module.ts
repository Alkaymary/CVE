import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { AssetDetectionRunEntity, AssetTechObservationEntity } from '../../core/entities/asset-detection.entity';
import { ProjectAssetEntity } from '../../core/entities/project-asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { PersonEntity } from '../../core/entities/person.entity';
import { ProjectAlertEntity } from '../../core/entities/project-alert.entity';
import { ProjectOwnerEntity } from '../../core/entities/project-owner.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { TechDetectionModule } from '../tech-detection/tech-detection.module';
import { DeliveryModule } from '../delivery/delivery.module';
import { WorkspaceSettingsModule } from '../workspace-settings/workspace-settings.module';
import { AuthModule } from '../auth/auth.module';
import { BillingModule } from '../billing/billing.module';
import { AssetsController } from './assets.controller';
import { ProjectAlertsController } from './project-alerts.controller';
import { AssetMatchOnCorpusChange } from './asset-match-on-corpus-change';
import { AssetRedetectJob } from './asset-redetect.job';
import { AssetsRepository } from './assets.repository';
import { AssetsService } from './assets.service';
import { ProjectFindingAlertsService } from './project-finding-alerts.service';

/**
 * Layer 2. Detection and matching arrive through `TechDetectionModule`, which binds
 * them to the `core/contracts` tokens. AssetsService therefore never learns which
 * implementation it received, and this module no longer owns any Layer 3 code.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AssetEntity, AssetTechEntity, AssetVulnEntity, AssetDetectionRunEntity, AssetTechObservationEntity, ProjectAssetEntity, WorkspaceEntity, ProjectAlertEntity, ProjectEntity, ProjectOwnerEntity, PersonEntity, UserEntity, CveEntity, CpeEntity]),
    TechDetectionModule,
    DeliveryModule,
    BillingModule,
    WorkspaceSettingsModule,
    AuthModule,
  ],
  controllers: [AssetsController, ProjectAlertsController],
  providers: [AssetsRepository, AssetsService, AssetMatchOnCorpusChange, AssetRedetectJob, ProjectFindingAlertsService],
  exports: [AssetsService, AssetsRepository, ProjectFindingAlertsService],
})
export class AssetsModule {}