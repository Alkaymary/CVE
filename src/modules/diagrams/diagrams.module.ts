import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiagramEntity } from '../../core/entities/diagram.entity';
import { DiagramViewEntity } from '../../core/entities/diagram-view.entity';
import { TopologyModule } from '../topology/topology.module';
import { DiagramsController } from './diagrams.controller';
import { DiagramsService } from './diagrams.service';

@Module({
  imports: [TypeOrmModule.forFeature([DiagramEntity, DiagramViewEntity]), TopologyModule],
  controllers: [DiagramsController],
  providers: [DiagramsService],
})
export class DiagramsModule {}
