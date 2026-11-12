import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { ExposureController } from './exposure.controller';
import { ExposureService } from './exposure.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AssetEntity, AssetVulnEntity, AssetTechEntity, CpeEntity]),
    AuthModule,
  ],
  controllers: [ExposureController],
  providers: [ExposureService],
  exports: [ExposureService],
})
export class ExposureModule {}