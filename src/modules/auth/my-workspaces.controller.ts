import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { BillingService } from '../billing/billing.service';
import { WorkspacesService } from '../workspaces/workspaces.service';
import { MembershipsService } from './memberships.service';

export interface MyWorkspaceView {
  id: number;
  name: string;
  status: string;
  role: string;
  planCode: string;
  planName: string;
}

class CreateMyWorkspaceBody {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;
}

/**
 * The signed-in account's own workspaces: the list behind the post-login
 * dashboard, and creating a new one from it. This is the app realm — a console
 * administrator has no memberships and gets an empty list.
 */
@Controller('me')
export class MyWorkspacesController {
  constructor(
    private readonly memberships: MembershipsService,
    private readonly workspaces: WorkspacesService,
    private readonly billing: BillingService,
  ) {}

  @Get('workspaces')
  async list(@Req() req: { user: { id: number } }): Promise<MyWorkspaceView[]> {
    const [memberships, plans, subscriptions] = await Promise.all([
      this.memberships.forUser(req.user.id),
      this.billing.plans(),
      this.billing.subscriptions(),
    ]);
    const planNames = new Map(plans.map((plan) => [plan.code, plan.name]));
    const byWorkspace = new Map(subscriptions.map((row) => [row.workspaceId, row]));

    return memberships.map((row) => {
      const subscription = byWorkspace.get(row.workspaceId);
      const planCode = subscription?.planCode ?? 'free';
      return {
        id: row.workspaceId,
        name: row.workspaceName,
        status: row.workspaceStatus,
        role: row.role,
        planCode,
        planName: planNames.get(planCode) ?? subscription?.planName ?? 'Free',
      };
    });
  }

  @Post('workspaces')
  async create(
    @Req() req: { user: { id: number; username: string } },
    @Body() body: CreateMyWorkspaceBody,
  ): Promise<MyWorkspaceView> {
    // Provision first: a workspace without its schema is not usable, and the caller
    // must not receive an id that points at a half-built tenant.
    const workspace = await this.workspaces.create(body.name);
    await this.workspaces.provision(workspace.id);
    await this.memberships.upsert(req.user.id, workspace.id, { role: 'manager' });
    await this.billing.assign(workspace.id, 'free', { id: req.user.id, username: req.user.username });
    return {
      id: workspace.id,
      name: workspace.name,
      status: 'active',
      role: 'manager',
      planCode: 'free',
      planName: 'Free',
    };
  }
}
