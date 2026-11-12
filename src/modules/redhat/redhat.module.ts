import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CveEntity } from '../../core/entities/cve.entity';
import { RedHatClient } from './redhat.client';
import { RedHatController } from './redhat.controller';
import { RedHatService } from './redhat.service';

/**
 * Layer 1. Red Hat Security Data is a secondary CVE enrichment source: it writes
 * the same corpus as NVD and CveFeed, and announces via the same `corpus.changed`
 * event, so assets re-match automatically without this module knowing they exist.
 */
@Module({
  imports: [TypeOrmModule.forFeature([CveEntity])],
  controllers: [RedHatController],
  providers: [RedHatClient, RedHatService],
})
export class RedHatModule {}
