import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { WorkspaceGrantEntity } from '../../core/entities/workspace-grant.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { WorkspacesController } from './workspaces.controller';
import { WorkspacesService } from './workspaces.service';
import { WorkspaceProvisionerService } from './workspace-provisioner.service';
import { GrantsController } from './grants.controller';
import { MessageTemplateController } from './message-template.controller';
import { GrantsService } from './grants.service';
import { AuditModule } from '../audit/audit.module';
import { WorkspaceSettingsModule } from '../workspace-settings/workspace-settings.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WorkspaceEntity,
      WorkspaceGrantEntity,
      MembershipEntity,
      UserEntity,
      AssetEntity,
    ]),
    AuditModule,
    WorkspaceSettingsModule,
  ],
  controllers: [WorkspacesController, GrantsController, MessageTemplateController],
  providers: [WorkspacesService, WorkspaceProvisionerService, GrantsService],
  exports: [WorkspacesService, GrantsService],
})
export class WorkspacesModule {}
