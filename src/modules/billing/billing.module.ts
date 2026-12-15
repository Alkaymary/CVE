import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../../core/entities/user.entity';
import { AuditModule } from '../audit/audit.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { BillingController } from './billing.controller';
import { BILLING_PROVIDER, ManualBillingProvider } from './billing.provider';
import { BillingScheduler } from './billing.scheduler';
import { BillingService } from './billing.service';
import { EntitlementsService } from './entitlements.service';
import { InvoiceEntity } from './invoice.entity';
import { PaymentEntity } from './payment.entity';
import { PlanVersionEntity } from './plan-version.entity';
import { PlanEntity } from './plan.entity';
import { WorkspaceSubscriptionEntity } from './workspace-subscription.entity';

/** Plans, subscriptions, subscribers and usage metering. */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      WorkspaceSubscriptionEntity,
      UserEntity,
      PlanEntity,
      PlanVersionEntity,
      InvoiceEntity,
      PaymentEntity,
    ]),
    WorkspacesModule,
    AuditModule,
  ],
  controllers: [BillingController],
  providers: [
    BillingService,
    BillingScheduler,
    EntitlementsService,
    { provide: BILLING_PROVIDER, useClass: ManualBillingProvider },
  ],
  exports: [BillingService, EntitlementsService],
})
export class BillingModule {}
