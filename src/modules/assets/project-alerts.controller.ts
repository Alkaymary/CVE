import { Controller, Get, Query, Req } from '@nestjs/common';
import { Permissions } from '../auth/decorators';
import { ScopeViewer } from '../auth/user-scope.service';
import { ProjectAlertView, ProjectFindingAlertsService } from './project-finding-alerts.service';

type ViewerRequest = { user: ScopeViewer & { permissions?: string[] | null } };

/**
 * The alerts a project owner received about new findings on their assets.
 *
 * The bell asks for this list. A member sees the alerts addressed to their own
 * account; a project manager or a platform administrator sees every alert of the
 * department, because they answer for those projects.
 */
@Controller('projects')
export class ProjectAlertsController {
  constructor(private readonly alerts: ProjectFindingAlertsService) {}

  @Permissions('projects:view')
  @Get('alerts')
  list(
    @Req() req: ViewerRequest,
    @Query('limit') limit?: string,
  ): Promise<ProjectAlertView[]> {
    const parsed = Number(limit);
    const take = Number.isInteger(parsed) && parsed > 0 ? parsed : 20;
    const canManage = req.user.role === 'admin'
      || (Array.isArray(req.user.permissions) && req.user.permissions.includes('projects:manage'));
    return this.alerts.forUser(req.user.id, canManage, take);
  }
}
