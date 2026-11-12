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
import { AddMemberDto, AddOwnerDto, CreatePersonDto, UpdateOwnerDto, UpdatePersonDto } from './dto/people.dto';
import {
  PersonView,
  ProjectMemberView,
  ProjectOwnerView,
  ProjectPeopleService,
} from './project-people.service';

type ViewerRequest = { user: ScopeViewer };

@Controller('people')
export class PeopleController {
  constructor(private readonly people: ProjectPeopleService) {}

  @Permissions('projects:view')
  @Get()
  list(
    @Req() req: ViewerRequest,
    @Query('search') search?: string,
  ): Promise<PersonView[]> {
    return this.people.listPeople(req.user, search);
  }

  @Permissions('projects:view')
  @Get(':id')
  get(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<PersonView> {
    return this.people.getPerson(req.user, id);
  }

  @Permissions('projects:manage')
  @Post()
  create(@Req() req: ViewerRequest, @Body() dto: CreatePersonDto): Promise<PersonView> {
    return this.people.createPerson(req.user, dto);
  }

  @Permissions('projects:manage')
  @Patch(':id')
  update(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePersonDto,
  ): Promise<PersonView> {
    return this.people.updatePerson(req.user, id, dto);
  }
}

@Controller('projects')
export class ProjectPeopleController {
  constructor(private readonly people: ProjectPeopleService) {}

  @Permissions('projects:view')
  @Get(':id/owners')
  owners(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<ProjectOwnerView[]> {
    return this.people.listOwners(req.user, id);
  }

  @Permissions('projects:manage')
  @Post(':id/owners')
  addOwner(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddOwnerDto,
  ): Promise<ProjectOwnerView> {
    return this.people.addOwner(req.user, id, dto);
  }

  @Permissions('projects:manage')
  @Patch(':id/owners/:ownerId')
  updateOwner(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('ownerId', ParseIntPipe) ownerId: number,
    @Body() dto: UpdateOwnerDto,
  ): Promise<ProjectOwnerView> {
    return this.people.updateOwner(req.user, id, ownerId, dto);
  }

  @Permissions('projects:manage')
  @Delete(':id/owners/:ownerId')
  @HttpCode(204)
  removeOwner(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('ownerId', ParseIntPipe) ownerId: number,
  ): Promise<void> {
    return this.people.removeOwner(req.user, id, ownerId);
  }

  @Permissions('projects:view')
  @Get(':id/members')
  members(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<ProjectMemberView[]> {
    return this.people.listMembers(req.user, id);
  }

  @Permissions('projects:manage')
  @Post(':id/members')
  addMember(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddMemberDto,
  ): Promise<ProjectMemberView> {
    return this.people.addMember(req.user, id, dto);
  }

  @Permissions('projects:manage')
  @Delete(':id/members/:memberId')
  @HttpCode(204)
  removeMember(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('memberId', ParseIntPipe) memberId: number,
  ): Promise<void> {
    return this.people.removeMember(req.user, id, memberId);
  }
}
