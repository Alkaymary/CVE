import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { AuditModule } from '../audit/audit.module';
import { DeliveryModule } from '../delivery/delivery.module';
import { WorkspaceSettingsModule } from '../workspace-settings/workspace-settings.module';
import { DepartmentChannelsController } from './department-channels.controller';
import { ExtensionsController } from './extensions.controller';
import { ExtensionsService } from './extensions.service';

/** Department-scoped extension configuration (ADR-0017 / ADR-0031). */
@Module({
  imports: [
    TypeOrmModule.forFeature([WorkspaceEntity, MembershipEntity]),
    DeliveryModule,
    WorkspaceSettingsModule,
    AuditModule,
  ],
  controllers: [ExtensionsController, DepartmentChannelsController],
  providers: [ExtensionsService],
  exports: [ExtensionsService],
})
export class ExtensionsModule {}
