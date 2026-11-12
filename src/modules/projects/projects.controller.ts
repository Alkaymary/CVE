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
  Req,
} from '@nestjs/common';
import { Permissions } from '../auth/decorators';
import { ScopeViewer } from '../auth/user-scope.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { QueryFindingsDto } from '../exposure/dto/query-findings.dto';
import { CreateProjectFolderDto, UpdateProjectFolderDto } from './dto/folder.dto';
import {
  ProjectExposure,
  ProjectFolderView,
  ProjectOwnerCandidate,
  ProjectOverview,
  ProjectSidebarItem,
  ProjectView,
  ProjectVulnHistory,
  ProjectsService,
} from './projects.service';
import { HistoryQueryDto } from './dto/history-query.dto';

type ViewerRequest = { user: ScopeViewer };

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Permissions('projects:view')
  @Get()
  list(@Req() req: ViewerRequest): Promise<ProjectView[]> {
    return this.projects.list(req.user);
  }

  @Permissions('projects:view')
  @Get('sidebar')
  sidebar(@Req() req: ViewerRequest): Promise<ProjectSidebarItem[]> {
    return this.projects.sidebar(req.user);
  }

  @Permissions('projects:view')
  @Get('folders')
  listFolders(@Req() req: ViewerRequest): Promise<ProjectFolderView[]> {
    return this.projects.listFolders(req.user);
  }

  @Permissions('projects:manage')
  @Post('folders')
  createFolder(
    @Req() req: ViewerRequest,
    @Body() dto: CreateProjectFolderDto,
  ): Promise<ProjectFolderView> {
    return this.projects.createFolder(req.user, dto);
  }

  @Permissions('projects:manage')
  @Patch('folders/:folderId')
  renameFolder(
    @Req() req: ViewerRequest,
    @Param('folderId', ParseIntPipe) folderId: number,
    @Body() dto: UpdateProjectFolderDto,
  ): Promise<ProjectFolderView> {
    return this.projects.renameFolder(req.user, folderId, dto);
  }

  @Permissions('projects:manage')
  @Delete('folders/:folderId')
  @HttpCode(204)
  removeFolder(
    @Req() req: ViewerRequest,
    @Param('folderId', ParseIntPipe) folderId: number,
  ): Promise<void> {
    return this.projects.removeFolder(req.user, folderId);
  }

  @Permissions('projects:manage')
  @Get('owner-candidates')
  ownerCandidates(@Req() req: ViewerRequest): Promise<ProjectOwnerCandidate[]> {
    return this.projects.ownerCandidates(req.user);
  }

  @Permissions('projects:view')
  @Get(':id/overview')
  overview(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ProjectOverview> {
    return this.projects.overview(req.user, id);
  }

  @Permissions('findings:view')
  @Get(':id/findings/history')
  history(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Query() query: HistoryQueryDto,
  ): Promise<ProjectVulnHistory> {
    return this.projects.vulnHistory(
      req.user,
      id,
      query.period ?? 'week',
      query.page ?? 1,
      query.pageSize ?? 25,
    );
  }

  @Permissions('projects:view')
  @Get(':id/exposure')
  exposure(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Query() query: QueryFindingsDto,
  ): Promise<ProjectExposure> {
    return this.projects.projectExposure(req.user, id, query);
  }

  @Permissions('projects:view')
  @Get(':id/health')
  health(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number) {
    return this.projects.health(req.user, id);
  }

  @Permissions('projects:view')
  @Get(':id')
  get(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<ProjectView> {
    return this.projects.get(req.user, id);
  }

  @Permissions('projects:manage')
  @Post()
  create(@Req() req: ViewerRequest, @Body() dto: CreateProjectDto): Promise<ProjectView> {
    return this.projects.create(req.user, dto);
  }

  @Permissions('projects:manage')
  @Patch(':id')
  update(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectView> {
    return this.projects.update(req.user, id, dto);
  }

  @Permissions('projects:manage')
  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.projects.remove(req.user, id);
  }
}
