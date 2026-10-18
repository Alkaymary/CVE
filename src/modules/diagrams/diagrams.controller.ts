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
} from '@nestjs/common';
import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { DiagramEntity } from '../../core/entities/diagram.entity';
import { Public } from '../auth/decorators';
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

@Controller('diagrams')
export class DiagramsController {
  constructor(private readonly diagrams: DiagramsService) {}

  @Get()
  list(): Promise<DiagramEntity[]> {
    return this.diagrams.list();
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
  stats(@Param('id', ParseIntPipe) id: number): Promise<DiagramStats> {
    return this.diagrams.getStats(id);
  }

  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number): Promise<DiagramEntity> {
    return this.diagrams.get(id);
  }

  @Post()
  create(@Body() body: SaveDiagramBody): Promise<DiagramEntity> {
    return this.diagrams.create(body);
  }

  @Post(':id/publish')
  publish(@Param('id', ParseIntPipe) id: number): Promise<DiagramEntity> {
    return this.diagrams.publish(id);
  }

  @Post(':id/unpublish')
  unpublish(@Param('id', ParseIntPipe) id: number): Promise<DiagramEntity> {
    return this.diagrams.unpublish(id);
  }

  @Post(':id/password')
  @HttpCode(200)
  setPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SharePasswordBody,
  ): Promise<DiagramEntity> {
    return this.diagrams.setPassword(id, body.password);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SaveDiagramBody,
  ): Promise<DiagramEntity> {
    return this.diagrams.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.diagrams.remove(id);
  }
}
