import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { DiagramEntity } from '../../core/entities/diagram.entity';
import { Public, Permissions } from '../auth/decorators';
import { DiagramsService, DiagramStats, LiveVariable, SaveDiagramDto } from './diagrams.service';
class SaveDiagramBody implements SaveDiagramDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsObject()
  data?: Record<string, unknown>;
}

class SharePasswordBody {
  @IsOptional()
  @IsString()
  @MaxLength(128)
  password?: string;
}

@Permissions('topology:view')
@Controller('diagrams')
export class DiagramsController {
  constructor(private readonly diagrams: DiagramsService) {}

  @Get()
  list(@Req() req: { user: { workspaceId?: number | null } }): Promise<DiagramEntity[]> {
    return this.diagrams.list(req.user.workspaceId ?? null);
  }

  @Public()
  @Get('public/:publicId')
  publicGet(
    @Param('publicId') publicId: string,
    @Headers('x-viewer') viewer?: string,
    @Headers('x-share-password') sharePassword?: string,
  ): Promise<{ name: string; data: Record<string, unknown>; variables: Record<string, LiveVariable> }> {
    return this.diagrams.publicPayload(publicId, viewer, sharePassword);
  }

  @Get(':id/stats')
  stats(@Req() req: { user: { workspaceId?: number | null } }, @Param('id', ParseIntPipe) id: number): Promise<DiagramStats> {
    return this.diagrams.getStats(id, req.user.workspaceId ?? null);
  }

  @Get(':id')
  get(@Req() req: { user: { workspaceId?: number | null } }, @Param('id', ParseIntPipe) id: number): Promise<DiagramEntity> {
    return this.diagrams.get(id, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Post()
  create(@Req() req: { user: { workspaceId?: number | null } }, @Body() body: SaveDiagramBody): Promise<DiagramEntity> {
    return this.diagrams.create(body, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Post(':id/publish')
  publish(@Req() req: { user: { workspaceId?: number | null } }, @Param('id', ParseIntPipe) id: number): Promise<DiagramEntity> {
    return this.diagrams.publish(id, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Post(':id/unpublish')
  unpublish(@Req() req: { user: { workspaceId?: number | null } }, @Param('id', ParseIntPipe) id: number): Promise<DiagramEntity> {
    return this.diagrams.unpublish(id, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Post(':id/password')
  @HttpCode(200)
  setPassword(
    @Req() req: { user: { workspaceId?: number | null } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SharePasswordBody,
  ): Promise<DiagramEntity> {
    return this.diagrams.setPassword(id, body.password, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Patch(':id')
  update(
    @Req() req: { user: { workspaceId?: number | null } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SaveDiagramBody,
  ): Promise<DiagramEntity> {
    return this.diagrams.update(id, body, req.user.workspaceId ?? null);
  }

  @Permissions('topology:manage')
  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: { user: { workspaceId?: number | null } }, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.diagrams.remove(id, req.user.workspaceId ?? null);
  }
}
