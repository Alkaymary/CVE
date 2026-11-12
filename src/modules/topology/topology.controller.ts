import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Put,
  Req,
} from '@nestjs/common';
import { IsArray, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { TopoEdgeEntity } from '../../core/entities/topo-edge.entity';
import { TopologyService, TopologyTree } from './topology.service';
import { Permissions } from '../auth/decorators';
import { ScopeViewer, UserScopeService } from '../auth/user-scope.service';
import { TopologyCanvasService } from './topology-canvas.service';
import { CreateTopologyCanvasItemDto, UpdateTopologyCanvasItemDto } from './topology-canvas.dto';
import { TopologyCanvasSettingsService } from './topology-canvas-settings.service';
import { UpdateTopologyCanvasSettingsDto } from './topology-canvas-settings.dto';
import { TopologyGroupsService } from './topology-groups.service';
import { CreateTopologyGroupDto, TransformTopologyGroupDto, UpdateTopologyGroupDto } from './topology-groups.dto';

class NameDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;
}

class CreateNodeDto extends NameDto {
  @IsOptional()
  @IsNumber()
  @Min(-100000)
  @Max(100000)
  x?: number;

  @IsOptional()
  @IsNumber()
  @Min(-100000)
  @Max(100000)
  y?: number;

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

  @IsOptional()
  @IsNumber()
  @Min(100)
  @Max(800)
  width?: number;

  @IsOptional()
  @IsNumber()
  @Min(80)
  @Max(600)
  height?: number;

  @IsOptional()
  @IsIn(['self', 'children', 'descendants'])
  displayScope?: 'self' | 'children' | 'descendants';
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

@Permissions('topology:view')
@Controller()
export class TopologyController {
  constructor(
    private readonly topology: TopologyService,
    private readonly canvas: TopologyCanvasService,
    private readonly canvasSettings: TopologyCanvasSettingsService,
    private readonly groups: TopologyGroupsService,
    private readonly scope: UserScopeService,
  ) {}

  @Get('topology')
  getTree(
    @Req() req: { user: ScopeViewer },
    @Query('includeAssets') includeAssets?: string,
  ): Promise<TopologyTree> {
    return this.topology.getTree(includeAssets !== 'false', req.user);
  }

  @Get('topology/canvas-settings')
  canvasSettingsGet(@Req() req: { user: ScopeViewer }) {
    return this.canvasSettings.get(req.user.workspaceId ?? 0);
  }

  @Permissions('topology:manage')
  @Patch('topology/canvas-settings')
  canvasSettingsUpdate(@Req() req: { user: ScopeViewer }, @Body() dto: UpdateTopologyCanvasSettingsDto) {
    if (req.user.workspaceId == null) throw new BadRequestException('Select a workspace before updating canvas settings');
    return this.canvasSettings.update(req.user.workspaceId, dto);
  }

  @Get('topology/groups')
  groupsList(@Req() req: { user: ScopeViewer }) {
    return this.groups.list(req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Post('topology/groups')
  groupsCreate(@Req() req: { user: ScopeViewer }, @Body() dto: CreateTopologyGroupDto) {
    return this.groups.create(dto, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Patch('topology/groups/:id')
  groupsUpdate(@Req() req: { user: ScopeViewer }, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTopologyGroupDto) {
    return this.groups.update(id, dto, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Patch('topology/groups/:id/transform')
  groupsTransform(@Req() req: { user: ScopeViewer }, @Param('id', ParseIntPipe) id: number, @Body() dto: TransformTopologyGroupDto) {
    return this.groups.transform(id, dto, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Delete('topology/groups/:id')
  @HttpCode(204)
  groupsRemove(@Req() req: { user: ScopeViewer }, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.groups.remove(id, req.user.workspaceId ?? null);
  }

  @Get('topology/canvas-items')
  canvasItems(@Req() req: { user: ScopeViewer }) {
    return this.canvas.list(req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Post('topology/canvas-items')
  createCanvasItem(@Req() req: { user: ScopeViewer }, @Body() dto: CreateTopologyCanvasItemDto) {
    return this.canvas.create(dto, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Patch('topology/canvas-items/:id')
  updateCanvasItem(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTopologyCanvasItemDto,
  ) {
    return this.canvas.update(id, dto, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Delete('topology/canvas-items/:id')
  @HttpCode(204)
  deleteCanvasItem(@Req() req: { user: ScopeViewer }, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.canvas.remove(id, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Post('topology/edges')
  createEdge(@Req() req: { user: ScopeViewer }, @Body() dto: EdgeDto): Promise<TopoEdgeEntity> {
    return this.topology.createEdge(dto.srcKind, dto.srcId, dto.dstKind, dto.dstId, req.user);
  }

  @Permissions('topology:manage')
  @Delete('topology/edges/:id')
  @HttpCode(204)
  deleteEdge(@Req() req: { user: ScopeViewer }, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topology.deleteEdge(id, req.user);
  }

  @Permissions('topology:manage')
  @Post('containers')
  createContainer(@Req() req: { user: ScopeViewer }, @Body() dto: CreateNodeDto): Promise<ContainerEntity> {
    return this.topology.createContainer(dto.name, dto.x, dto.y, req.user);
  }

  @Permissions('topology:manage')
  @Patch('containers/:id')
  updateContainer(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNodeDto,
  ): Promise<ContainerEntity> {
    return this.topology.updateContainer(id, { name: dto.name, x: dto.x, y: dto.y, width: dto.width, height: dto.height, displayScope: dto.displayScope }, req.user);
  }

  @Permissions('topology:manage')
  @Delete('containers/:id')
  @HttpCode(204)
  deleteContainer(@Req() req: { user: ScopeViewer }, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topology.deleteContainer(id, req.user);
  }

  @Permissions('topology:manage')
  @Post('containers/:id/services')
  createService(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateNodeDto,
  ): Promise<ServiceEntity> {
    return this.topology.createService(id, dto.name, dto.x, dto.y, req.user);
  }

  @Permissions('topology:manage')
  @Patch('services/:id')
  updateService(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNodeDto,
  ): Promise<ServiceEntity> {
    return this.topology.updateService(id, {
      name: dto.name,
      containerId: dto.containerId,
      x: dto.x,
      y: dto.y,
      width: dto.width,
      height: dto.height,
      displayScope: dto.displayScope === 'children' ? 'descendants' : dto.displayScope,
    }, req.user);
  }

  @Permissions('topology:manage')
  @Put('containers/order')
  orderContainers(@Req() req: { user: ScopeViewer }, @Body() dto: OrderDto): Promise<void> {
    return this.topology.orderContainers(dto.ids, req.user);
  }

  @Permissions('topology:manage')
  @Put('containers/:id/services/order')
  orderServices(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: OrderDto,
  ): Promise<void> {
    return this.topology.orderServices(id, dto.ids, req.user);
  }

  @Permissions('topology:manage')
  @Put('services/:id/assets/order')
  async orderAssets(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: OrderDto,
  ): Promise<void> {
    for (const assetId of dto.ids) await this.scope.assertAsset(req.user, assetId);
    return this.topology.orderAssets(id, dto.ids, req.user);
  }

  @Permissions('topology:manage')
  @Delete('services/:id')
  @HttpCode(204)
  deleteService(@Req() req: { user: ScopeViewer }, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topology.deleteService(id, req.user);
  }

  @Permissions('topology:manage')
  @Patch('assets/:id/assign')
  async assignAsset(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignDto,
  ): Promise<void> {
    await this.scope.assertAsset(req.user, id);
    return this.topology.assignAsset(id, dto.serviceId ?? null, dto.taskId ?? null, req.user);
  }

  @Permissions('topology:manage')
  @Post('services/:id/tasks')
  createTask(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateNodeDto,
  ): Promise<TaskEntity> {
    return this.topology.createTask(id, dto.name, dto.x, dto.y, req.user);
  }

  @Permissions('topology:manage')
  @Patch('tasks/:id')
  updateTask(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNodeDto,
  ): Promise<TaskEntity> {
    return this.topology.updateTask(id, {
      name: dto.name,
      serviceId: dto.serviceId,
      x: dto.x,
      y: dto.y,
      width: dto.width,
      height: dto.height,
    }, req.user);
  }

  @Permissions('topology:manage')
  @Delete('tasks/:id')
  @HttpCode(204)
  deleteTask(@Req() req: { user: ScopeViewer }, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topology.deleteTask(id, req.user);
  }

  @Permissions('topology:manage')
  @Put('services/:id/tasks/order')
  orderTasks(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: OrderDto,
  ): Promise<void> {
    return this.topology.orderTasks(id, dto.ids, req.user);
  }

  @Permissions('topology:manage')
  @Put('tasks/:id/assets/order')
  async orderTaskAssets(
    @Req() req: { user: ScopeViewer },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: OrderDto,
  ): Promise<void> {
    for (const assetId of dto.ids) await this.scope.assertAsset(req.user, assetId);
    return this.topology.orderTaskAssets(id, dto.ids, req.user);
  }
}
