import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { CvesController } from './cves.controller';
import { CvesRepository } from './cves.repository';
import { CvesService } from './cves.service';

@Module({
  imports: [TypeOrmModule.forFeature([CveEntity, CpeEntity, AssetVulnEntity])],
  controllers: [CvesController],
  providers: [CvesRepository, CvesService],
  exports: [CvesService],
})
export class CvesModule {}