import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { AuditModule } from '../audit/audit.module';
import { BillingModule } from '../billing/billing.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { SignupAdminController } from './signup-admin.controller';
import { SignupController } from './signup.controller';
import { SignupMailer } from './signup.mailer';
import { SignupRequestEntity } from './signup-request.entity';
import { SignupService } from './signup.service';

/** Public self-serve onboarding (P2). */
@Module({
  imports: [
    TypeOrmModule.forFeature([SignupRequestEntity, UserEntity, MembershipEntity]),
    WorkspacesModule,
    BillingModule,
    AuditModule,
  ],
  controllers: [SignupController, SignupAdminController],
  providers: [SignupService, SignupMailer],
})
export class SignupModule {}
