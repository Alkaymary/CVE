import { BadRequestException, Body, Controller, DefaultValuePipe, Get, Param, ParseIntPipe, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { DastService } from './dast.service';
import { StartScanDto } from './scan.dto';
import { StartTargetScanDto } from './target.dto';
import { CreateDastAuthProfileDto } from './auth-profile.dto';
import { CreateVaultSecretDto } from './vault.dto';

@Controller()
export class DastController {
  constructor(private readonly dast: DastService) {}
  @Get('dast/status') status() { return this.dast.status(); }
  @Get('dast/engines') engines() { return this.dast.engines(); }
  @Post('assets/:id/dast/scans') start(@Param('id', ParseIntPipe) id: number, @Body() dto: StartScanDto) { return this.dast.start(id, dto); }
  @Post('dast/targets/:kind/:id/scan') startTarget(@Param('kind') kind: 'service' | 'task', @Param('id', ParseIntPipe) id: number, @Body() dto: StartTargetScanDto) { if (!['service', 'task'].includes(kind)) throw new BadRequestException('Target must be a service or task'); return this.dast.startTarget(kind, id, dto); }
  @Get('assets/:id/dast/scans') history(@Param('id', ParseIntPipe) id: number) { return this.dast.history(id); }
  @Get('dast/scans') allScans() { return this.dast.allRuns(); }
  @Get('assets/:id/dast/profiles') profiles(@Param('id', ParseIntPipe) id: number) { return this.dast.savedProfiles(id); }
  @Get('assets/:id/dast/auth-profiles') authProfiles(@Param('id', ParseIntPipe) id: number) { return this.dast.authProfileList(id); }
  @Post('assets/:id/dast/auth-profiles') createAuthProfile(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateDastAuthProfileDto) { return this.dast.createAuthProfile(id, dto); }
  @Post('assets/:id/dast/auth-profiles/:profileId/delete') removeAuthProfile(@Param('id', ParseIntPipe) id: number, @Param('profileId') profileId: string) { return this.dast.removeAuthProfile(id, profileId); }
  @Get('assets/:id/dast/vault') vault(@Param('id', ParseIntPipe) id: number) { return this.dast.vaultList(id); }
  @Post('assets/:id/dast/vault') vaultCreate(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateVaultSecretDto) { return this.dast.vaultCreate(id, dto); }
  @Post('assets/:id/dast/vault/:secretId/delete') vaultRemove(@Param('id', ParseIntPipe) id: number, @Param('secretId') secretId: string) { return this.dast.vaultRemove(id, secretId); }
  @Post('assets/:id/dast/vault/:secretId/preview') vaultPreview(@Param('id', ParseIntPipe) id: number, @Param('secretId') secretId: string) { return this.dast.vaultPreview(id, secretId); }
  @Get('dast/scans/:id') get(@Param('id', ParseUUIDPipe) id: string, @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number) { return this.dast.get(id, page); }
  @Get('dast/scans/:id/engines') engineRuns(@Param('id', ParseUUIDPipe) id: string) { return this.dast.engineRuns(id); }
  @Get('dast/scans/:id/report') report(@Param('id', ParseUUIDPipe) id: string) { return this.dast.get(id, 1, true); }
  @Post('dast/scans/:id/cancel') cancel(@Param('id', ParseUUIDPipe) id: string) { return this.dast.cancel(id); }
}
