import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkspaceAiSettingsEntity } from '../../core/entities/workspace-ai-settings.entity';
import { WorkspaceExtensionPolicyEntity } from '../../core/entities/workspace-extension-policy.entity';
import { WorkspaceSmtpSettingsEntity } from '../../core/entities/workspace-smtp-settings.entity';
import { WorkspaceTelegramSettingsEntity } from '../../core/entities/workspace-telegram-settings.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { WorkspaceAiSettingsService } from './workspace-ai-settings.service';
import { WorkspaceExtensionPolicyService } from './workspace-extension-policy.service';
import { WorkspaceSmtpSettingsService } from './workspace-smtp-settings.service';
import { WorkspaceTelegramSettingsService } from './workspace-telegram-settings.service';

/**
 * Department-scoped settings that both the AI pipeline and the console need.
 *
 * Kept separate from the extensions module so `AiModule` can depend on the settings
 * without depending on the delivery layer.
 */
@Module({
  imports: [TypeOrmModule.forFeature([
    WorkspaceAiSettingsEntity,
    WorkspaceSmtpSettingsEntity,
    WorkspaceTelegramSettingsEntity,
    WorkspaceExtensionPolicyEntity,
    WorkspaceEntity,
  ])],
  providers: [
    WorkspaceAiSettingsService,
    WorkspaceSmtpSettingsService,
    WorkspaceTelegramSettingsService,
    WorkspaceExtensionPolicyService,
  ],
  exports: [
    WorkspaceAiSettingsService,
    WorkspaceSmtpSettingsService,
    WorkspaceTelegramSettingsService,
    WorkspaceExtensionPolicyService,
  ],
})
export class WorkspaceSettingsModule {}
