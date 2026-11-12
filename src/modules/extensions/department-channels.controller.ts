import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MembershipEntity } from '../../core/entities/membership.entity';
import type { ScopeViewer } from '../auth/user-scope.service';
import { ConsoleAccess, Permissions } from '../auth/decorators';
import { hasPermission } from '../auth/permissions';
import {
  ExtensionsService,
  type ExtensionActor,
  type TelegramBody,
  type TelegramBotBody,
  type WebhookBody,
} from './extensions.service';
/**
 * Department-application channel surface (ADR-0031 amendment).
 *
 * Console operators keep `/extensions` for full control-plane setup. Department
 * managers may operate webhook and Telegram channels for their own department,
 * and may only *test* email subscriptions / named SMTP relays here — email and
 * SMTP CRUD stay on the console. Never platform channels.
 */
@ConsoleAccess()
@Controller('workspaces/:workspaceId/channels')
export class DepartmentChannelsController {
  constructor(
    private readonly extensions: ExtensionsService,
    @InjectRepository(MembershipEntity)
    private readonly memberships: Repository<MembershipEntity>,
  ) {}

  @Permissions('integrations:view')
  @Get()
  async snapshot(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Req() req: { user: ScopeViewer },
  ) {
    const membership = await this.assertMember(req.user, workspaceId, false);
    const full = await this.extensions.snapshot(workspaceId);
    return {
      workspace: full.workspace,
      policy: full.policy,
      channels: full.channels,
      telegramBots: full.telegramBots,
      emailServers: full.emailServers,
      transports: full.transports,
      events: full.events,
      canManage: this.canManageActor(req.user, membership),
    };
  }

  @Post('webhooks')
  async createWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: WebhookBody,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    await this.assertMember(req.user, workspaceId, true);
    return this.extensions.createWebhook(workspaceId, body, this.actor(req.user));
  }

  @Patch('webhooks/:channelId')
  async updateWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Body() body: WebhookBody,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    await this.assertMember(req.user, workspaceId, true);
    return this.extensions.updateWebhook(workspaceId, channelId, body, this.actor(req.user));
  }

  @Post('webhooks/:channelId/enable')
  enableWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.setWebhookActive(workspaceId, channelId, true, this.actor(req.user)));
  }

  @Post('webhooks/:channelId/disable')
  disableWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.setWebhookActive(workspaceId, channelId, false, this.actor(req.user)));
  }

  @Post('webhooks/:channelId/test')
  testWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.testWebhook(workspaceId, channelId, this.actor(req.user)));
  }

  @Post('webhooks/:channelId/rotate-secret')
  rotateWebhookSecret(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.rotateWebhookSecret(workspaceId, channelId, this.actor(req.user)));
  }

  @Delete('webhooks/:channelId')
  removeWebhook(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.removeWebhook(workspaceId, channelId, this.actor(req.user)));
  }

  /** Department app may test email delivery; create/update/delete stay on `/extensions`. */
  @Post('email/:channelId/test')
  testEmail(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.testEmail(workspaceId, channelId, this.actor(req.user)));
  }

  /** Department app may verify a named relay; SMTP CRUD stays on `/extensions`. */
  @Post('email-servers/:serverId/test')
  testEmailServer(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('serverId', ParseIntPipe) serverId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.testEmailServer(workspaceId, serverId, this.actor(req.user)));
  }

  @Post('telegram')
  createTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: TelegramBody,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.createTelegram(workspaceId, body, this.actor(req.user)));
  }

  @Patch('telegram/:channelId')
  updateTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Body() body: TelegramBody,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.updateTelegram(workspaceId, channelId, body, this.actor(req.user)));
  }

  @Post('telegram/:channelId/enable')
  enableTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.setTelegramActive(workspaceId, channelId, true, this.actor(req.user)));
  }

  @Post('telegram/:channelId/disable')
  disableTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.setTelegramActive(workspaceId, channelId, false, this.actor(req.user)));
  }

  @Post('telegram/:channelId/test')
  testTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.testTelegram(workspaceId, channelId, this.actor(req.user)));
  }

  @Delete('telegram/:channelId')
  removeTelegram(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('channelId', ParseIntPipe) channelId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.removeTelegram(workspaceId, channelId, this.actor(req.user)));
  }

  @Post('telegram-bots')
  createTelegramBot(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() body: TelegramBotBody,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.createTelegramBot(workspaceId, body, this.actor(req.user)));
  }

  @Post('telegram-bots/:botId/verify')
  verifyTelegramBot(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('botId', ParseIntPipe) botId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.verifyTelegramBot(workspaceId, botId, this.actor(req.user)));
  }

  @Delete('telegram-bots/:botId')
  removeTelegramBot(
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Param('botId', ParseIntPipe) botId: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    return this.withWrite(req.user, workspaceId, () =>
      this.extensions.removeTelegramBot(workspaceId, botId, this.actor(req.user)));
  }

  private actor(user: ScopeViewer & { username?: string }): ExtensionActor {
    return { id: user.id, username: user.username };
  }

  /**
   * Department managers always operate their own channels, even when an older
   * membership row still carries an explicit permission list without
   * `integrations:manage`. Platform admins keep full access.
   */
  private canManageActor(user: ScopeViewer, membership: MembershipEntity | null): boolean {
    if (user.role === 'admin') return true;
    if (membership?.role === 'manager') return true;
    return hasPermission(user, 'integrations:manage');
  }

  private async withWrite<T>(
    user: ScopeViewer & { username?: string },
    workspaceId: number,
    run: () => Promise<T>,
  ): Promise<T> {
    await this.assertMember(user, workspaceId, true);
    return run();
  }

  private async assertMember(
    actor: ScopeViewer,
    workspaceId: number,
    write: boolean,
  ): Promise<MembershipEntity | null> {
    if (actor.role === 'admin') return null;
    const membership = await this.memberships.findOne({
      where: { userId: actor.id, workspaceId, isActive: true },
    });
    if (!membership) throw new ForbiddenException('This department is outside your membership');
    if (membership.expiresAt && membership.expiresAt.getTime() <= Date.now()) {
      throw new ForbiddenException('This department is outside your membership');
    }
    if (write) {
      const allowed = membership.role === 'manager'
        || membership.permissions.includes('integrations:manage')
        || hasPermission(actor, 'integrations:manage');
      if (!allowed) {
        throw new ForbiddenException('Managing channels requires integrations:manage');
      }
    }
    return membership;
  }
}
