import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req } from '@nestjs/common';
import { ConsoleAccess, Roles } from '../auth/decorators';
import { GrantsService, type GrantActor } from './grants.service';

interface RequestWithUser {
  user?: {
    id?: number;
    username?: string;
    role?: string;
    workspaceId?: number | null;
  };
}

interface JoinBody {
  slug?: string;
  code?: string;
}

interface CreateGrantBody {
  role?: string;
  permissions?: string[];
  scopeAll?: boolean;
  expiresAt?: string;
}

function actorOf(req: RequestWithUser): GrantActor {
  return {
    id: req.user?.id ?? 0,
    username: req.user?.username,
    role: req.user?.role,
    workspaceId: req.user?.workspaceId ?? null,
  };
}

/**
 * Tenant access grants (ADR-0018).
 *
 * `POST /workspaces/join` is for any authenticated account; the other routes are for the
 * platform administrator or a manager of that workspace, enforced in the service.
 */
@ConsoleAccess()
@Controller('workspaces')
export class GrantsController {
  constructor(private readonly grants: GrantsService) {}

  @Roles('admin', 'analyst', 'manager', 'viewer', 'auditor')
  @Post('join')
  join(@Body() body: JoinBody, @Req() req: RequestWithUser) {
    return this.grants.redeem(body.slug ?? '', body.code ?? '', actorOf(req));
  }

  @Get(':id/grants')
  list(@Param('id', ParseIntPipe) id: number, @Req() req: RequestWithUser) {
    return this.grants.list(id, actorOf(req));
  }

  @Post(':id/grants')
  create(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateGrantBody,
    @Req() req: RequestWithUser,
  ) {
    return this.grants.create(id, body, actorOf(req));
  }

  @Delete(':id/grants/:grantId')
  revoke(
    @Param('id', ParseIntPipe) id: number,
    @Param('grantId', ParseIntPipe) grantId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.grants.revoke(id, grantId, actorOf(req));
  }
}
