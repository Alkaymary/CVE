import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { IsArray, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { TopoEdgeEntity } from '../../core/entities/topo-edge.entity';
import { TopologyService, TopologyTree } from './topology.service';

class NameDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;
}

class AssignDto {
  @IsOptional()
  @IsInt()
  serviceId?: number | null;

  @IsOptional()
  @IsInt()
  taskId?: number | null;
}

class UpdateNodeDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsInt()
  containerId?: number;

  @IsOptional()
  @IsInt()
  serviceId?: number;

  @IsOptional()
  x?: number;

  @IsOptional()
  y?: number;
}

class OrderDto {
  @IsArray()
  @IsInt({ each: true })
  ids: number[];
}

class EdgeDto {
  @IsIn(['container', 'service', 'task'])
  srcKind: string;

  @IsInt()
  srcId: number;

  @IsIn(['container', 'service', 'task'])
  dstKind: string;

  @IsInt()
  dstId: number;
}

@Controller()
export class TopologyController {
  constructor(private readonly topology: TopologyService) {}

  @Get('topology')
  getTree(): Promise<TopologyTree> {
    return this.topology.getTree();
  }

  @Post('topology/edges')
  createEdge(@Body() dto: EdgeDto): Promise<TopoEdgeEntity> {
    return this.topology.createEdge(dto.srcKind, dto.srcId, dto.dstKind, dto.dstId);
  }

  @Delete('topology/edges/:id')
  @HttpCode(204)
  deleteEdge(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topology.deleteEdge(id);
  }

  @Post('containers')
  createContainer(@Body() dto: NameDto): Promise<ContainerEntity> {
    return this.topology.createContainer(dto.name);
  }

  @Patch('containers/:id')
  updateContainer(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNodeDto,
  ): Promise<ContainerEntity> {
    return this.topology.updateContainer(id, { name: dto.name, x: dto.x, y: dto.y });
  }

  @Delete('containers/:id')
  @HttpCode(204)
  deleteContainer(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topology.deleteContainer(id);
  }

  @Post('containers/:id/services')
  createService(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: NameDto,
  ): Promise<ServiceEntity> {
    return this.topology.createService(id, dto.name);
  }

  @Patch('services/:id')
  updateService(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNodeDto,
  ): Promise<ServiceEntity> {
    return this.topology.updateService(id, {
      name: dto.name,
      containerId: dto.containerId,
      x: dto.x,
      y: dto.y,
    });
  }

  @Put('containers/order')
  orderContainers(@Body() dto: OrderDto): Promise<void> {
    return this.topology.orderContainers(dto.ids);
  }

  @Put('containers/:id/services/order')
  orderServices(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: OrderDto,
  ): Promise<void> {
    return this.topology.orderServices(id, dto.ids);
  }

  @Put('services/:id/assets/order')
  orderAssets(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: OrderDto,
  ): Promise<void> {
    return this.topology.orderAssets(id, dto.ids);
  }

  @Delete('services/:id')
  @HttpCode(204)
  deleteService(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topology.deleteService(id);
  }

  @Patch('assets/:id/assign')
  assignAsset(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignDto,
  ): Promise<void> {
    return this.topology.assignAsset(id, dto.serviceId ?? null, dto.taskId ?? null);
  }

  @Post('services/:id/tasks')
  createTask(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: NameDto,
  ): Promise<TaskEntity> {
    return this.topology.createTask(id, dto.name);
  }

  @Patch('tasks/:id')
  updateTask(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNodeDto,
  ): Promise<TaskEntity> {
    return this.topology.updateTask(id, {
      name: dto.name,
      serviceId: dto.serviceId,
      x: dto.x,
      y: dto.y,
    });
  }

  @Delete('tasks/:id')
  @HttpCode(204)
  deleteTask(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topology.deleteTask(id);
  }

  @Put('services/:id/tasks/order')
  orderTasks(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: OrderDto,
  ): Promise<void> {
    return this.topology.orderTasks(id, dto.ids);
  }

  @Put('tasks/:id/assets/order')
  orderTaskAssets(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: OrderDto,
  ): Promise<void> {
    return this.topology.orderTaskAssets(id, dto.ids);
  }
}