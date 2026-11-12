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
  Req,
} from '@nestjs/common';
import { AssetEntity } from '../../core/entities/asset.entity';
import { ProbeResult, probeUrl } from './asset-probe';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { AssetsService, AssetWithVulns } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { UpdateAssetVulnDto } from './dto/update-asset-vuln.dto';
import { UpdateTechDto } from './dto/update-tech.dto';
import { AssetHistoryQueryDto } from './dto/asset-history-query.dto';
import { Permissions } from '../auth/decorators';
import { ScopeViewer } from '../auth/user-scope.service';

type ViewerRequest = { user: ScopeViewer };

@Controller()
export class AssetsController {
  constructor(private readonly assets: AssetsService) {}

  @Permissions('assets:create')
  @Post('assets')
  create(
    @Req() req: ViewerRequest,
    @Body() dto: CreateAssetDto,
  ): Promise<AssetEntity> {
    return this.assets.create(dto, req.user);
  }

  // Declared before `assets/:id` so "probe" is not parsed as an id.
  @Permissions('assets:view')
  @Get('assets/probe')
  probe(@Query('url') url: string): Promise<ProbeResult> {
    return probeUrl(url ?? '');
  }

  @Permissions('assets:view')
  @Get('assets')
  list(
    @Req() req: ViewerRequest,
    @Query('projectId') projectId?: string,
  ): Promise<unknown[]> {
    if (projectId === undefined || projectId === '') return this.assets.list(req.user);
    const parsed = Number(projectId);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      throw new BadRequestException('projectId must be a positive integer');
    }
    return this.assets.list(req.user, parsed);
  }

  @Permissions('assets:view')
  @Get('assets/:id/history')
  history(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Query() query: AssetHistoryQueryDto,
  ) {
    return this.assets.history(id, query, req.user);
  }

  @Permissions('assets:view')
  @Get('assets/:id/detections')
  detections(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.assets.detectionHistory(id, req.user);
  }

  @Permissions('assets:view')
  @Get('assets/:id')
  get(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AssetWithVulns> {
    return this.assets.getWithVulns(id, req.user);
  }

  @Permissions('assets:update')
  @Patch('assets/:id')
  update(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssetDto,
  ): Promise<AssetEntity> {
    return this.assets.update(id, dto, req.user);
  }

  @Permissions('assets:update')
  @Post('assets/:id/suspend')
  @HttpCode(200)
  suspend(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AssetEntity> {
    return this.assets.suspend(id, req.user);
  }

  @Permissions('assets:update')
  @Post('assets/:id/resume')
  @HttpCode(200)
  resume(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AssetEntity> {
    return this.assets.resume(id, req.user);
  }

  @Permissions('assets:delete')
  @Delete('assets/:id')
  @HttpCode(204)
  remove(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    return this.assets.remove(id, req.user);
  }

  @Permissions('assets:update')
  @Post('assets/:id/match')
  @HttpCode(200)
  rematch(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ matched: number }> {
    return this.assets.rematch(id, req.user);
  }

  @Permissions('technology:detect')
  @Post('assets/:id/detect')
  detect(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ techs: AssetTechEntity[]; matched: number }> {
    return this.assets.detectExisting(id, req.user);
  }

  @Permissions('technology:detect')
  @Patch('assets/:id/techs/:techId')
  updateTech(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('techId', ParseIntPipe) techId: number,
    @Body() dto: UpdateTechDto,
  ): Promise<{ tech: AssetTechEntity; matched: number }> {
    return this.assets.updateTech(id, techId, dto, req.user);
  }

  @Permissions('findings:update')
  @Patch('asset-vulns/:id')
  updateVuln(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssetVulnDto,
  ): Promise<AssetVulnEntity> {
    return this.assets.updateVuln(id, dto, req.user);
  }
}
