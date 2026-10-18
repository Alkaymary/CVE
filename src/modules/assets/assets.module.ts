import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { TechDetectionModule } from '../tech-detection/tech-detection.module';
import { AssetsController } from './assets.controller';
import { AssetMatchOnCorpusChange } from './asset-match-on-corpus-change';
import { AssetRedetectJob } from './asset-redetect.job';
import { AssetsRepository } from './assets.repository';
import { AssetsService } from './assets.service';

/**
 * Layer 2. Detection and matching arrive through `TechDetectionModule`, which binds
 * them to the `core/contracts` tokens. AssetsService therefore never learns which
 * implementation it received, and this module no longer owns any Layer 3 code.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AssetEntity, AssetTechEntity, AssetVulnEntity]),
    TechDetectionModule,
  ],
  controllers: [AssetsController],
  providers: [AssetsRepository, AssetsService, AssetMatchOnCorpusChange, AssetRedetectJob],
  exports: [AssetsService, AssetsRepository],
})
export class AssetsModule {}