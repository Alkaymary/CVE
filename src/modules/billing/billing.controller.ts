import { Body, Controller, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsString, MaxLength } from 'class-validator';
import { ConsoleOnly, Roles } from '../auth/decorators';
import { BillingService, CreatePlanInput, SubscriptionView, UsageReport } from './billing.service';
import { Plan } from './plans';

class AssignPlanBody {
  @Type(() => Number)
  @IsInt()
  workspaceId: number;

  @IsString()
  @MaxLength(32)
  planCode: string;
}

/**
 * Platform billing console. Console-only by construction: a tenant
 * administrator cannot read or change another tenant's plan.
 */
@Controller('billing')
@ConsoleOnly()
@Roles('admin')
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get('plans')
  plans(): Promise<Plan[]> {
    return this.billing.plans();
  }

  /** Creates a custom plan. The body carries code, name, price and optional limits. */
  @Post('plans')
  createPlan(
    @Req() req: { user: { id: number; username: string } },
    @Body() body: CreatePlanInput,
  ): Promise<Plan> {
    return this.billing.createPlan(body, req.user);
  }

  /**
   * Saves limit overrides for one plan. The body is a partial limits object:
   * a number sets a limit, `null` makes it unlimited, an absent key keeps the
   * catalog default. The service rejects unknown keys and unsafe values.
   */
  @Patch('plans/:code/limits')
  setLimits(
    @Req() req: { user: { id: number; username: string } },
    @Param('code') code: string,
    @Body() body: Record<string, unknown>,
  ): Promise<Plan> {
    return this.billing.setLimits(code, body, req.user);
  }

  @Get('subscriptions')
  subscriptions(): Promise<SubscriptionView[]> {
    return this.billing.subscriptions();
  }

  @Post('subscriptions')
  assign(
    @Req() req: { user: { id: number; username: string } },
    @Body() body: AssignPlanBody,
  ): Promise<SubscriptionView> {
    return this.billing.assign(body.workspaceId, body.planCode, req.user);
  }

  @Get('usage')
  usage(): Promise<UsageReport> {
    return this.billing.usage();
  }
}
