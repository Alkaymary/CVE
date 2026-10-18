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
  Query,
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

@Controller()
export class AssetsController {
  constructor(private readonly assets: AssetsService) {}

  @Post('assets')
  create(@Body() dto: CreateAssetDto): Promise<AssetEntity> {
    return this.assets.create(dto);
  }

  // Declared before `assets/:id` so "probe" is not parsed as an id.
  @Get('assets/probe')
  probe(@Query('url') url: string): Promise<ProbeResult> {
    return probeUrl(url ?? '');
  }

  @Get('assets')
  list(): Promise<AssetEntity[]> {
    return this.assets.list();
  }

  @Get('assets/:id')
  get(@Param('id', ParseIntPipe) id: number): Promise<AssetWithVulns> {
    return this.assets.getWithVulns(id);
  }

  @Patch('assets/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssetDto,
  ): Promise<AssetEntity> {
    return this.assets.update(id, dto);
  }

  @Post('assets/:id/suspend')
  @HttpCode(200)
  suspend(@Param('id', ParseIntPipe) id: number): Promise<AssetEntity> {
    return this.assets.suspend(id);
  }

  @Post('assets/:id/resume')
  @HttpCode(200)
  resume(@Param('id', ParseIntPipe) id: number): Promise<AssetEntity> {
    return this.assets.resume(id);
  }

  @Delete('assets/:id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.assets.remove(id);
  }

  @Post('assets/:id/match')
  @HttpCode(200)
  rematch(@Param('id', ParseIntPipe) id: number): Promise<{ matched: number }> {
    return this.assets.rematch(id);
  }

  @Post('assets/:id/detect')
  detect(@Param('id', ParseIntPipe) id: number): Promise<{ techs: AssetTechEntity[]; matched: number }> {
    return this.assets.detectExisting(id);
  }

  @Patch('assets/:id/techs/:techId')
  updateTech(
    @Param('id', ParseIntPipe) id: number,
    @Param('techId', ParseIntPipe) techId: number,
    @Body() dto: UpdateTechDto,
  ): Promise<{ tech: AssetTechEntity; matched: number }> {
    return this.assets.updateTech(id, techId, dto);
  }

  @Patch('asset-vulns/:id')
  updateVuln(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssetVulnDto,
  ): Promise<AssetVulnEntity> {
    return this.assets.updateVuln(id, dto);
  }
}