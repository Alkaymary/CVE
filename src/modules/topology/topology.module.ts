import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { TopoEdgeEntity } from '../../core/entities/topo-edge.entity';
import { TopologyCanvasItemEntity } from '../../core/entities/topology-canvas-item.entity';
import { AssetsModule } from '../assets/assets.module';
import { AuthModule } from '../auth/auth.module';
import { TopologyController } from './topology.controller';
import { TopologyCanvasService } from './topology-canvas.service';
import { TopologyCanvasGroupEntity } from './topology-canvas-group.entity';
import { TopologyCanvasSettingsEntity } from './topology-canvas-settings.entity';
import { TopologyCanvasSettingsService } from './topology-canvas-settings.service';
import { TopologyGroupsService } from './topology-groups.service';
import { TopologyService } from './topology.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContainerEntity, ServiceEntity, TaskEntity, AssetEntity, TopoEdgeEntity,
      TopologyCanvasItemEntity, TopologyCanvasGroupEntity, TopologyCanvasSettingsEntity,
    ]),
    AssetsModule,
    AuthModule,
  ],
  controllers: [TopologyController],
  providers: [TopologyService, TopologyCanvasService, TopologyCanvasSettingsService, TopologyGroupsService],
  exports: [TopologyService],
})
export class TopologyModule {}
