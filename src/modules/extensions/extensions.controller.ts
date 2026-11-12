import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ConsoleAccess, Roles } from '../auth/decorators';
import type { AiSettingsPatch } from '../workspace-settings/workspace-ai-settings.service';
import type { ExtensionPolicyPatch } from '../workspace-settings/workspace-extension-policy.service';
import type { EmailServerInput } from '../delivery/email-server.service';
import {
  ExtensionsService,
  type ExtensionActor,
  type TelegramBody,
  type TelegramBotBody,
  type WebhookBody,
} from './extensions.service';
import type { SmtpSettingsPatch } from '../workspace-settings/workspace-smtp-settings.service';

interface RequestWithUser {
  user?: { id?: number; username?: string };
}

interface EmailBody {
  name?: string;
  recipients?: string[];
  events?: string[];
  severities?: string[];
  serverId?: number | null;
}

function actorOf(req: RequestWithUser): ExtensionActor {
  return { id: req.user?.id, username: req.user?.username };
}

/**
 * Configuration surface for one department's extensions.
 *
 * Deliberately under `/workspaces/:id` and not under `/delivery` or `/ai`: those
 * prefixes return department data and are gated behind break-glass for a platform
 * administrator (ADR-0015). Settings are control-plane, so an operator can prepare a
 * department before anyone has been granted access to its assets.
 */
@ConsoleAccess()
@Roles('admin')
@Controller('workspaces/:workspaceId/extensions')
export class ExtensionsController {
  constructor(private readonly extensions: ExtensionsService) {}

  @Get()
  snapshot(@Param('workspaceId', ParseIntPipe) workspaceId: number) {
    return this.extensions.snapshot(workspaceId);
  }

  @Patch('policy')
  updatePolicy(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: ExtensionPolicyPatch,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.updatePolicy(workspaceId, body, actorOf(req));
  }

  @Patch('ai')
  updateAi(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: AiSettingsPatch,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.updateAi(workspaceId, body, actorOf(req));
  }

  @Delete('ai')
  resetAi(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.resetAi(workspaceId, actorOf(req));
  }

  @Get('smtp')
  smtp(@Param('workspaceId', ParseIntPipe) workspaceId: number) {
    return this.extensions.smtp(workspaceId);
  }

  @Patch('smtp')
  updateSmtp(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: SmtpSettingsPatch,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.updateSmtp(workspaceId, body, actorOf(req));
  }

  @Delete('smtp')
  resetSmtp(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.resetSmtp(workspaceId, actorOf(req));
  }

  @Post('smtp/test')
  testSmtp(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.testSmtp(workspaceId, actorOf(req));
  }

  @Post('smtp/send-test')
  sendSmtpTest(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: { to?: string; sample?: string },
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.sendSmtpTest(workspaceId, body.to, actorOf(req), body.sample);
  }

  @Post('webhooks')
  createWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: WebhookBody,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.createWebhook(workspaceId, body, actorOf(req));
  }

  @Patch('webhooks/:channelId')
  updateWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Body() body: WebhookBody,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.updateWebhook(workspaceId, channelId, body, actorOf(req));
  }

  @Post('webhooks/:channelId/enable')
  enableWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.setWebhookActive(workspaceId, channelId, true, actorOf(req));
  }

  @Post('webhooks/:channelId/disable')
  disableWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.setWebhookActive(workspaceId, channelId, false, actorOf(req));
  }

  @Post('webhooks/:channelId/test')
  testWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.testWebhook(workspaceId, channelId, actorOf(req));
  }

  @Post('webhooks/:channelId/rotate-secret')
  rotateWebhookSecret(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.rotateWebhookSecret(workspaceId, channelId, actorOf(req));
  }

  @Delete('webhooks/:channelId')
  removeWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.removeWebhook(workspaceId, channelId, actorOf(req));
  }

  @Post('email')
  createEmail(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: EmailBody,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.createEmail(workspaceId, body, actorOf(req));
  }

  @Post('email-servers')
  createEmailServer(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: EmailServerInput,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.createEmailServer(workspaceId, body, actorOf(req));
  }

  @Patch('email-servers/:serverId')
  updateEmailServer(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('serverId', ParseIntPipe) serverId: number,
    @Body() body: EmailServerInput,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.updateEmailServer(workspaceId, serverId, body, actorOf(req));
  }

  @Post('email-servers/:serverId/test')
  testEmailServer(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('serverId', ParseIntPipe) serverId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.testEmailServer(workspaceId, serverId, actorOf(req));
  }

  @Delete('email-servers/:serverId')
  removeEmailServer(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('serverId', ParseIntPipe) serverId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.removeEmailServer(workspaceId, serverId, actorOf(req));
  }

  @Patch('email/:channelId')
  updateEmail(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Body() body: EmailBody,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.updateEmail(workspaceId, channelId, body, actorOf(req));
  }

  @Post('email/:channelId/enable')
  enableEmail(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.setEmailActive(workspaceId, channelId, true, actorOf(req));
  }

  @Post('email/:channelId/disable')
  disableEmail(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.setEmailActive(workspaceId, channelId, false, actorOf(req));
  }

  @Post('email/:channelId/test')
  testEmail(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.testEmail(workspaceId, channelId, actorOf(req));
  }

  @Delete('email/:channelId')
  removeEmail(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.removeEmail(workspaceId, channelId, actorOf(req));
  }

  @Post('telegram')
  createTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: TelegramBody,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.createTelegram(workspaceId, body, actorOf(req));
  }

  @Post('telegram-bots')
  createTelegramBot(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: TelegramBotBody,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.createTelegramBot(workspaceId, body, actorOf(req));
  }

  @Post('telegram-bots/:botId/verify')
  verifyTelegramBot(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('botId', ParseIntPipe) botId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.verifyTelegramBot(workspaceId, botId, actorOf(req));
  }

  @Delete('telegram-bots/:botId')
  removeTelegramBot(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('botId', ParseIntPipe) botId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.removeTelegramBot(workspaceId, botId, actorOf(req));
  }

  @Post('telegram-bots/:botId/resolve-chats')
  resolveTelegramChats(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('botId', ParseIntPipe) botId: number,
    @Body() body: { chatIds?: string[] },
  ) {
    return this.extensions.resolveTelegramChats(workspaceId, botId, body.chatIds);
  }

  @Get('telegram-bots/:botId/chats')
  listTelegramChats(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('botId', ParseIntPipe) botId: number,
  ) {
    return this.extensions.listTelegramChats(workspaceId, botId);
  }

  @Patch('telegram/:channelId')
  updateTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Body() body: TelegramBody,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.updateTelegram(workspaceId, channelId, body, actorOf(req));
  }

  @Post('telegram/:channelId/enable')
  enableTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.setTelegramActive(workspaceId, channelId, true, actorOf(req));
  }

  @Post('telegram/:channelId/disable')
  disableTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.setTelegramActive(workspaceId, channelId, false, actorOf(req));
  }

  @Post('telegram/:channelId/test')
  testTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.testTelegram(workspaceId, channelId, actorOf(req));
  }

  @Delete('telegram/:channelId')
  removeTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: RequestWithUser,
  ) {
    return this.extensions.removeTelegram(workspaceId, channelId, actorOf(req));
  }
}
