import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { BillingController } from './billing.controller';
import { BILLING_PROVIDER, ManualBillingProvider } from './billing.provider';
import { BillingService } from './billing.service';
import { EntitlementsService } from './entitlements.service';
import { PlanEntity } from './plan.entity';
import { WorkspaceSubscriptionEntity } from './workspace-subscription.entity';

/** Plans, subscriptions and usage metering (P2 billing core). */
@Module({
  imports: [
    TypeOrmModule.forFeature([WorkspaceSubscriptionEntity, PlanEntity]),
    WorkspacesModule,
    AuditModule,
  ],
  controllers: [BillingController],
  providers: [
    BillingService,
    EntitlementsService,
    { provide: BILLING_PROVIDER, useClass: ManualBillingProvider },
  ],
  exports: [BillingService, EntitlementsService],
})
export class BillingModule {}
