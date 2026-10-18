import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CveEntity } from '../../core/entities/cve.entity';
import { CveFeedClient } from './cvefeed.client';
import { CveFeedController } from './cvefeed.controller';
import { CveFeedService } from './cvefeed.service';

@Module({
  imports: [TypeOrmModule.forFeature([CveEntity])],
  controllers: [CveFeedController],
  providers: [CveFeedClient, CveFeedService],
})
export class CveFeedModule {}