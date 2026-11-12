import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TECH_DETECTOR, TECH_MATCHER } from '../../core/contracts/tech.contracts';
import { AssetEntity } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { TechDetectService } from './tech-detect.service';
import { TechMatchingRepository } from './tech-matching.repository';
import { VulnerabilityMatcherService } from './vulnerability-matcher.service';
import { TechIconController } from './tech-icon.controller';

/**
 * Layer 3. Owns technology detection and vulnerability matching, and publishes them
 * under the `core/contracts` tokens so Layer 2 can depend on the interface without
 * knowing these classes exist.
 *
 * Nothing in this module imports Layer 2 — the dependency points one way, and
 * `TechMatchingRepository` reads entities directly rather than through Layer 2's
 * repository.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AssetEntity, AssetTechEntity, AssetVulnEntity, CpeEntity, CveEntity]),
  ],
  controllers: [TechIconController],
  providers: [
    TechMatchingRepository,
    TechDetectService,
    VulnerabilityMatcherService,
    { provide: TECH_DETECTOR, useExisting: TechDetectService },
    { provide: TECH_MATCHER, useExisting: VulnerabilityMatcherService },
  ],
  exports: [TECH_DETECTOR, TECH_MATCHER, TechDetectService],
})
export class TechDetectionModule {}
