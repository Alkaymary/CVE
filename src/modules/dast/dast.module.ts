import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { BrowserScanner } from './browser-scanner';
import { DastController } from './dast.controller';
import { DastService } from './dast.service';
import { ScanProfileEntity, ScanRunEntity } from './scan.entity';
import { ZapClient } from './zap.client';
import { EngineRunEntity } from './engine.entity';
import { DastAuthProfileEntity } from './auth-profile.entity';
import { DastSecretBox } from './secret-box.service';
import { BrowserRecorderService } from './browser-recorder.service';
import { BrowserRecorderController } from './browser-recorder.controller';
import { DastVaultSecretEntity } from './vault.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AssetEntity, AssetTechEntity, AssetVulnEntity, CpeEntity, ServiceEntity, TaskEntity, ScanProfileEntity, ScanRunEntity, EngineRunEntity, DastAuthProfileEntity, DastVaultSecretEntity])],
  controllers: [DastController, BrowserRecorderController], providers: [DastService, ZapClient, BrowserScanner, DastSecretBox, BrowserRecorderService],
})
export class DastModule {}
