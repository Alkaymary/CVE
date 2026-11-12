import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CvesModule } from '../cves/cves.module';
import { TechDetectionModule } from '../tech-detection/tech-detection.module';
import { AuthModule } from '../auth/auth.module';
import { AuditModule } from '../audit/audit.module';
import { WorkspaceSettingsModule } from '../workspace-settings/workspace-settings.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { CveVerifyService } from './cve-verify.service';

@Module({
  imports: [
    CvesModule,
    TechDetectionModule,
    AuthModule,
    AuditModule,
    WorkspaceSettingsModule,
    TypeOrmModule.forFeature([AssetVulnEntity, AssetEntity, AssetTechEntity, CpeEntity]),
  ],
  controllers: [AiController],
  providers: [AiService, CveVerifyService],
})
export class AiModule {}
