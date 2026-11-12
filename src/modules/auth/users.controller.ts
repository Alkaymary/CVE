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
  Req,
} from '@nestjs/common';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional as IsOptionalValidator,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { USER_ROLES } from '../../core/entities/user.entity';
import { ConsoleAccess, Permissions } from './decorators';
import { MembershipSummary } from './memberships.service';
import {
  CreateUserInput,
  PermissionCatalogView,
  ScopeView,
  UpdateUserInput,
  UserView,
  UsersService,
} from './users.service';

class TopologyScopeBody {
  @IsString()
  @IsIn(['container', 'service', 'task'])
  kind: 'container' | 'service' | 'task';

  @IsInt()
  refId: number;
}

class CreateUserBody {
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  username: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @IsOptionalValidator()
  @IsString()
  @MaxLength(100)
  displayName?: string;

  @IsOptionalValidator()
  @IsString()
  @IsIn([...USER_ROLES])
  role?: string;

  @IsOptionalValidator()
  @IsBoolean()
  mfaRequired?: boolean;

  @IsOptionalValidator()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @IsOptionalValidator()
  @IsBoolean()
  scopeAll?: boolean;

  @IsOptionalValidator()
  @IsArray()
  @IsInt({ each: true })
  assetIds?: number[];

  @IsOptionalValidator()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TopologyScopeBody)
  topology?: TopologyScopeBody[];

  @IsOptionalValidator()
  @IsInt()
  workspaceId?: number | null;
}

class UpdateUserBody {
  @IsOptionalValidator()
  @IsString()
  @MaxLength(100)
  displayName?: string;

  @IsOptionalValidator()
  @IsString()
  @IsIn([...USER_ROLES])
  role?: string;

  @IsOptionalValidator()
  @IsBoolean()
  isActive?: boolean;

  @IsOptionalValidator()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password?: string;

  @IsOptionalValidator()
  @IsBoolean()
  mfaRequired?: boolean;

  @IsOptionalValidator()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @IsOptionalValidator()
  @IsInt()
  workspaceId?: number | null;
}

class SetScopesBody {
  @IsOptionalValidator()
  @IsBoolean()
  scopeAll?: boolean;

  @IsOptionalValidator()
  @IsArray()
  @IsInt({ each: true })
  assetIds?: number[];

  @IsOptionalValidator()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TopologyScopeBody)
  topology?: TopologyScopeBody[];
}

class MembershipBody {
  @IsInt()
  workspaceId: number;

  @IsOptionalValidator()
  @IsString()
  @IsIn(['viewer', 'analyst', 'auditor', 'manager'])
  role?: string;

  @IsOptionalValidator()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @IsOptionalValidator()
  @IsBoolean()
  scopeAll?: boolean;
}

class UpdateMembershipBody {
  @IsOptionalValidator()
  @IsString()
  @IsIn(['viewer', 'analyst', 'auditor', 'manager'])
  role?: string;

  @IsOptionalValidator()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @IsOptionalValidator()
  @IsBoolean()
  scopeAll?: boolean;

  @IsOptionalValidator()
  @IsBoolean()
  isActive?: boolean;
}

type ActoredRequest = {
  user: { id: number; role: string; scopeAll?: boolean; permissions?: string[] };
};

@Permissions('users:manage')
@ConsoleAccess()
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list(@Req() req: ActoredRequest): Promise<UserView[]> {
    return this.users.list(req.user);
  }

  @Get('permissions')
  catalog(): PermissionCatalogView {
    return this.users.catalog();
  }

  @Get('directory')
  directory(@Req() req: ActoredRequest): Promise<UserView[]> {
    return this.users.directory(req.user);
  }

  @Get(':id/scopes')
  scopes(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ScopeView> {
    return this.users.getScopes(req.user, id);
  }

  @Put(':id/scopes')
  setScopes(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SetScopesBody,
  ): Promise<ScopeView> {
    return this.users.setScopes(req.user, id, body);
  }

  @Get(':id/memberships/:workspaceId/scopes')
  membershipScopes(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
  ): Promise<ScopeView> {
    return this.users.getScopes(req.user, id, workspaceId);
  }

  @Put(':id/memberships/:workspaceId/scopes')
  setMembershipScopes(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: SetScopesBody,
  ): Promise<ScopeView> {
    return this.users.setScopes(req.user, id, body, workspaceId);
  }

  @Get(':id/memberships')
  memberships(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<MembershipSummary[]> {
    return this.users.listMemberships(req.user, id);
  }

  @Post(':id/memberships')
  addMembership(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: MembershipBody,
  ): Promise<MembershipSummary[]> {
    return this.users.addMembership(req.user, id, body);
  }

  @Patch(':id/memberships/:workspaceId')
  updateMembership(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: UpdateMembershipBody,
  ): Promise<MembershipSummary[]> {
    return this.users.updateMembership(req.user, id, workspaceId, body);
  }

  @Delete(':id/memberships/:workspaceId')
  @HttpCode(204)
  removeMembership(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
  ): Promise<void> {
    return this.users.removeMembership(req.user, id, workspaceId);
  }

  @Post()
  create(
    @Req() req: ActoredRequest,
    @Body() body: CreateUserBody,
  ): Promise<UserView> {
    return this.users.create(req.user, body as CreateUserInput);
  }

  @Patch(':id')
  update(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateUserBody,
  ): Promise<UserView> {
    return this.users.update(req.user, id, body as UpdateUserInput);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @Req() req: ActoredRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    return this.users.remove(req.user, id, req.user.id);
  }
}
