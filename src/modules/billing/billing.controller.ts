import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { ConsoleOnly, Roles } from '../auth/decorators';
import {
  AnalyticsReport,
  BillingService,
  CreatePlanInput,
  UpdatePlanInput,
  SubscriberDetail,
  SubscriberView,
  SubscriptionView,
  UpdateWorkspaceInput,
  UsageReport,
  WorkspaceDetail,
  WorkspaceDirectoryRow,
} from './billing.service';
import { InvoiceEntity } from './invoice.entity';
import { PaymentEntity } from './payment.entity';
import { Plan } from './plans';

class AssignPlanBody {
  @Type(() => Number)
  @IsInt()
  workspaceId: number;

  @IsString()
  @MaxLength(32)
  planCode: string;
}

class TransitionBody {
  @IsIn(['trialing', 'active', 'past_due', 'canceled'])
  status: 'trialing' | 'active' | 'past_due' | 'canceled';

  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;
}

class UpdateWorkspaceBody {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;
}

class TransferOwnerBody {
  @Type(() => Number)
  @IsInt()
  ownerUserId: number;
}

class UpdateSubscriberBody {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/^[A-Za-z0-9._-]{3,32}$/)
  username?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  displayName?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/^(?:$|[^\s@]+@[^\s@]+\.[^\s@]+)$/)
  @MaxLength(254)
  email?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/^(?:$|[+0-9 ()\-]{5,32})$/)
  phone?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(60)
  firstName?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(60)
  lastName?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/^(?:$|\d{4}-\d{2}-\d{2})$/)
  birthDate?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(60)
  nationality?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(300)
  addressLine?: string;
}

class SubscriberStatusBody {
  @IsBoolean()
  active: boolean;

  @IsString()
  @MinLength(3)
  @MaxLength(500)
  reason: string;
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

  /** Creates a custom plan. The body carries code, name, price, trial days and limits. */
  @Post('plans')
  createPlan(
    @Req() req: { user: { id: number; username: string } },
    @Body() body: CreatePlanInput,
  ): Promise<Plan> {
    return this.billing.createPlan(body, req.user);
  }

  /**
   * Updates plan name, price, custom flag and/or limits. Catalog-only plans are
   * written to the database on first edit. The plan code stays immutable.
   */
  @Patch('plans/:code')
  updatePlan(
    @Req() req: { user: { id: number; username: string } },
    @Param('code') code: string,
    @Body() body: UpdatePlanInput,
  ): Promise<Plan> {
    return this.billing.updatePlan(code, body, req.user);
  }

  /**
   * Saves limit overrides for one plan. The body is a partial limits object:
   * a number sets a limit, `null` makes it unlimited, an absent key keeps the
   * catalog default. A new plan version is written for existing subscriptions.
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

  /** Moves a subscription through the state machine (activate, past_due, cancel). */
  @Patch('subscriptions/:id')
  transition(
    @Req() req: { user: { id: number; username: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: TransitionBody,
  ): Promise<SubscriptionView> {
    return this.billing.transition(id, body.status, req.user, body.reason);
  }

  @Get('subscribers')
  subscribers(): Promise<SubscriberView[]> {
    return this.billing.subscribers();
  }

  /** The workspace directory: owner, plan, subscription state and live usage. */
  @Get('workspaces')
  workspaces(): Promise<WorkspaceDirectoryRow[]> {
    return this.billing.workspaceDirectory();
  }

  /** One workspace with properties, plan, usage, limits and members. */
  @Get('workspaces/:id')
  workspace(@Param('id', ParseIntPipe) id: number): Promise<WorkspaceDetail | null> {
    return this.billing.workspaceDetail(id);
  }

  /** Renames a workspace or updates its business contact details. */
  @Patch('workspaces/:id')
  updateWorkspace(
    @Req() req: { user: { id: number; username: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateWorkspaceBody,
  ): Promise<WorkspaceDetail> {
    return this.billing.updateWorkspace(id, body, req.user);
  }

  @Patch('workspaces/:id/owner')
  transferOwner(
    @Req() req: { user: { id: number; username: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: TransferOwnerBody,
  ): Promise<WorkspaceDetail> {
    return this.billing.transferOwner(id, body.ownerUserId, req.user);
  }

  @Get('subscribers/:id')
  subscriber(@Param('id', ParseIntPipe) id: number): Promise<SubscriberDetail | null> {
    return this.billing.subscriber(id);
  }

  @Patch('subscribers/:id')
  updateSubscriber(
    @Req() req: { user: { id: number; username: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateSubscriberBody,
  ): Promise<SubscriberDetail> {
    return this.billing.updateSubscriber(id, body, req.user);
  }

  @Patch('subscribers/:id/status')
  setSubscriberStatus(
    @Req() req: { user: { id: number; username: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: SubscriberStatusBody,
  ): Promise<SubscriberDetail> {
    return this.billing.setSubscriberStatus(id, body.active, body.reason, req.user);
  }

  @Get('analytics')
  analytics(): Promise<AnalyticsReport> {
    return this.billing.analytics();
  }

  @Get('invoices')
  invoices(): Promise<InvoiceEntity[]> {
    return this.billing.invoices();
  }

  @Get('payments')
  payments(): Promise<PaymentEntity[]> {
    return this.billing.payments();
  }

  @Get('usage')
  usage(): Promise<UsageReport> {
    return this.billing.usage();
  }
}
