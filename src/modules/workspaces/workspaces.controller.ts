import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ConsoleAccess, Roles } from '../auth/decorators';
import { WorkspaceOverview, WorkspaceView, WorkspaceViewer, WorkspacesService } from './workspaces.service';

class WorkspaceNameBody {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name: string;
}

class WorkspaceLogoBody {
  @IsOptional()
  @IsString()
  @MaxLength(200000)
  logo?: string | null;
}

type ActoredRequest = {
  user: { id: number; role: string; scopeAll?: boolean; permissions?: string[] };
};

class WorkspaceStatusBody {
  @IsIn(['active', 'suspended', 'archived'])
  status: 'active' | 'suspended' | 'archived';

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

@ConsoleAccess()
@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspaces: WorkspacesService) {}

  @Get()
  list(@Req() req: { user: WorkspaceViewer }): Promise<WorkspaceView[]> {
    return this.workspaces.list(req.user);
  }

  @Roles('admin')
  @Get(':id/structure')
  structure(
    @Req() req: { user: { id: number; username: string; role: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.workspaces.structure(id, req.user);
  }

  @Roles('admin')
  @Get(':id/assets/:assetId/audit')
  assetAudit(
    @Req() req: { user: { id: number; username: string; role: string } },
    @Param('id', ParseIntPipe) id: number,
    @Param('assetId', ParseIntPipe) assetId: number,
  ) {
    return this.workspaces.assetAudit(id, assetId, req.user);
  }

  @Roles('admin')
  @Get('overview')
  overview(): Promise<WorkspaceOverview[]> {
    return this.workspaces.overview();
  }

  @Roles('admin')
  @Post(':id/provision')
  provision(@Param('id', ParseIntPipe) id: number): Promise<WorkspaceView> {
    return this.workspaces.provision(id);
  }

  @Roles('admin')
  @Patch(':id/status')
  setStatus(
    @Req() req: { user: { id: number; username: string; role: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: WorkspaceStatusBody,
  ): Promise<WorkspaceView> {
    return this.workspaces.setStatus(id, body.status, req.user, body.reason);
  }

  @Patch(':id/logo')
  setLogo(
    @Req() req: { user: { id: number; username: string; role: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: WorkspaceLogoBody,
  ): Promise<WorkspaceView> {
    return this.workspaces.setLogo(id, body.logo, req.user);
  }

  @Roles('admin')
  @Post()
  create(@Body() body: WorkspaceNameBody): Promise<WorkspaceView> {
    return this.workspaces.create(body.name);
  }

  @Roles('admin')
  @Patch(':id')
  rename(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: WorkspaceNameBody,
  ): Promise<WorkspaceView> {
    return this.workspaces.rename(id, body.name);
  }

  @Roles('admin')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.workspaces.remove(id);
  }
}
