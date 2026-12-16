import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { AuditService } from '../audit/audit.service';
import { DeliveryService } from '../delivery/delivery.service';
import { EmailService, type EmailSubscriptionInput } from '../delivery/email.service';
import { TelegramService, type TelegramSubscriptionInput } from '../delivery/telegram.service';
import { TelegramBotService } from '../delivery/telegram-bot.service';
import { EmailServerService, type EmailServerInput } from '../delivery/email-server.service';
import { listWebhookEvents } from '../delivery/webhook-events';
import {
  TELEGRAM_EVENT_SAMPLES,
  TELEGRAM_EVENT_TEMPLATES,
  renderTelegramPreview,
  telegramTemplateEvents,
  telegramTemplatePlaceholders,
} from '../delivery/telegram-event-templates';
import {
  WorkspaceAiSettingsService,
  type AiSettingsPatch,
} from '../workspace-settings/workspace-ai-settings.service';
import {
  WorkspaceExtensionPolicyService,
  type ExtensionPolicyPatch,
} from '../workspace-settings/workspace-extension-policy.service';
import {
  WorkspaceSmtpSettingsService,
  type SmtpSettingsPatch,
} from '../workspace-settings/workspace-smtp-settings.service';

export interface ExtensionActor {
  id?: number;
  username?: string;
}

export interface WebhookBody {
  name?: string;
  url?: string;
  events?: string[];
  severities?: string[];
}

export interface TelegramBody {
  name?: string;
  botId?: number;
  chatIds?: string[];
  events?: string[];
  severities?: string[];
  botToken?: string;
}

export interface TelegramBotBody {
  name?: string;
  botToken?: string;
}

/**
 * Department extensions: the AI override and the three delivery channels that belong
 * to one department (ADR-0017).
 *
 * This is control-plane, not department data: it never reads assets or findings, so it
 * does not sit behind the break-glass gate. The delivery services are shared with the
 * platform page and take the department as an explicit scope, which is what keeps a
 * channel from leaking into another department's events.
 */
@Injectable()
export class ExtensionsService {
  constructor(
    @InjectRepository(WorkspaceEntity)
    private readonly workspaces: Repository<WorkspaceEntity>,
    private readonly webhooks: DeliveryService,
    private readonly email: EmailService,
    private readonly emailServers: EmailServerService,
    private readonly telegram: TelegramService,
    private readonly telegramBots: TelegramBotService,
    private readonly ai: WorkspaceAiSettingsService,
    private readonly smtpSettings: WorkspaceSmtpSettingsService,
    private readonly policy: WorkspaceExtensionPolicyService,
    private readonly audit: AuditService,
  ) {}

  /**
   * The shipped Telegram message shapes, each rendered against its own sample
   * payload. Plain text on purpose: the send path is what applies MarkdownV2, and
   * the operator is reading for content, not for escape characters.
   */
  telegramTemplates(): Array<{ event: string; template: string; variables: string[]; preview: string; used: string[] }> {
    return telegramTemplateEvents().map((event) => {
      const spec = TELEGRAM_EVENT_TEMPLATES[event];
      const sample = TELEGRAM_EVENT_SAMPLES[event] ?? {};
      return {
        event,
        template: spec.template,
        variables: spec.variables,
        used: telegramTemplatePlaceholders(spec.template),
        preview: renderTelegramPreview(spec.template, sample),
      };
    });
  }

  /** Queues every shipped Telegram template as a review message for one subscription. */
  async telegramTemplateSamples(workspaceId: number, channelId: number) {
    await this.requireWorkspace(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'telegram');
    return this.telegram.testSamples(channelId, workspaceId);
  }
  async snapshot(workspaceId: number) {
    const workspace = await this.requireWorkspace(workspaceId);
    const [ai, smtp, policy, webhook, email, telegram, telegramBots, emailServers, emailTransport, telegramTransport] = await Promise.all([
      this.ai.view(workspaceId),
      this.smtpSettings.view(workspaceId),
      this.policy.view(workspaceId),
      this.webhooks.list(workspaceId),
      this.email.list(workspaceId),
      this.telegram.list(workspaceId),
      this.telegramBots.list(workspaceId),
      this.emailServers.list(workspaceId),
      this.email.status(workspaceId),
      this.telegram.status(),
    ]);
    return {
      workspace: {
        id: workspace.id,
        name: workspace.name,
        schemaName: workspace.schemaName,
        status: workspace.status,
        isDefault: workspace.isDefault,
      },
      policy,
      ai,
      smtp,
      channels: { webhook, email, telegram },
      telegramBots,
      emailServers,
      // The platform transports stay global except SMTP, which a department can replace
      // with its own relay. The console says so instead of failing silently at send time.
      transports: {
        email: { configured: emailTransport.configured, from: emailTransport.from, source: emailTransport.source },
        telegram: { configured: telegramTransport.configured },
      },
      health: {
        webhookActive: webhook.filter((row) => row.active).length,
        emailActive: email.filter((row) => row.active).length,
        telegramActive: telegram.filter((row) => row.active).length,
        telegramBots: telegramBots.length,
        emailServers: emailServers.length,
        emailTransportConfigured: emailTransport.configured,
        telegramTransportConfigured: telegramTransport.configured,
        aiEnabled: Boolean(ai.enabled),
        aiHasKey: Boolean(ai.hasKey),
      },
      events: listWebhookEvents()
        .filter((event) => event.subscribable)
        .map((event) => ({
          name: event.name,
          category: event.category,
          description: event.description,
        })),
    };
  }

  async updatePolicy(workspaceId: number, patch: ExtensionPolicyPatch, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    const view = await this.policy.update(workspaceId, patch, actor.username ?? null);
    await this.log(workspaceId, actor, 'extension.policy.update', 'extension-policy', workspaceId, {
      allowWebhook: view.allowWebhook,
      allowEmail: view.allowEmail,
      allowTelegram: view.allowTelegram,
      allowAi: view.allowAi,
    });
    return view;
  }

  /** The relay a department resolves to, for the settings screens. */
  smtp(workspaceId: number) {
    return this.smtpSettings.view(workspaceId);
  }

  async updateSmtp(workspaceId: number, patch: SmtpSettingsPatch, actor: ExtensionActor) {    await this.assertWritable(workspaceId);
    const view = await this.smtpSettings.update(workspaceId, patch, actor.username ?? null);
    await this.log(workspaceId, actor, 'extension.smtp.update', 'smtp-settings', workspaceId, {
      enabled: view.enabled,
      host: view.host,
      port: view.port,
      secure: view.secure,
      hasPassword: view.hasPassword,
      fromAddress: view.fromAddress,
    });
    return view;
  }

  async resetSmtp(workspaceId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    const view = await this.smtpSettings.reset(workspaceId);
    await this.log(workspaceId, actor, 'extension.smtp.reset', 'smtp-settings', workspaceId);
    return view;
  }

  /** Opens a real SMTP connection and authenticates; sends nothing. */
  async testSmtp(workspaceId: number, actor: ExtensionActor) {
    await this.requireWorkspace(workspaceId);
    const result = await this.smtpSettings.verify(workspaceId);
    await this.log(workspaceId, actor, 'extension.smtp.test', 'smtp-settings', workspaceId, {
      host: result.host,
      port: result.port,
    });
    return result;
  }

  /** Sends the saved template to one address. The recipient is not written to the audit trail. */
  async sendSmtpTest(workspaceId: number, to: unknown, actor: ExtensionActor, sample?: unknown) {
    await this.requireWorkspace(workspaceId);
    const result = await this.smtpSettings.sendTest(workspaceId, String(to ?? ''), typeof sample === 'string' ? sample : undefined);
    await this.log(workspaceId, actor, 'extension.smtp.send-test', 'smtp-settings', workspaceId, {
      host: result.host,
      port: result.port,
    });
    return result;
  }

  async updateAi(workspaceId: number, patch: AiSettingsPatch, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    if (patch.enabled) await this.policy.assertAllowed(workspaceId, 'ai');
    const view = await this.ai.update(workspaceId, patch, actor.username ?? null);
    await this.log(workspaceId, actor, 'extension.ai.update', 'ai-settings', workspaceId, {
      enabled: view.enabled,
      model: view.model,
      hasKey: view.hasKey,
      dailyRequestLimit: view.dailyRequestLimit,
      allowReport: view.allowReport,
      allowVerify: view.allowVerify,
      allowPoc: view.allowPoc,
    });
    return view;
  }

  async resetAi(workspaceId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    const view = await this.ai.reset(workspaceId);
    await this.log(workspaceId, actor, 'extension.ai.reset', 'ai-settings', workspaceId);
    return view;
  }

  async createWebhook(workspaceId: number, body: WebhookBody, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'webhook');
    const created = await this.webhooks.create({
      name: body.name ?? '',
      url: body.url ?? '',
      events: body.events,
      severities: body.severities,
      workspaceId,
    });
    await this.log(workspaceId, actor, 'extension.webhook.create', 'webhook', created.subscription.id, {
      name: created.subscription.name,
      url: created.subscription.url,
      events: created.subscription.events,
    });
    return created;
  }

  async updateWebhook(workspaceId: number, channelId: number, body: WebhookBody, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'webhook');
    const updated = await this.webhooks.update(channelId, body, workspaceId);
    await this.log(workspaceId, actor, 'extension.webhook.update', 'webhook', channelId, {
      name: updated.name,
      url: updated.url,
      events: updated.events,
    });
    return updated;
  }

  async setWebhookActive(workspaceId: number, channelId: number, active: boolean, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    // Blocked means blocked in both directions: the console owns the channel, so the
    // department may not turn it on or off.
    await this.policy.assertAllowed(workspaceId, 'webhook');
    const updated = await this.webhooks.setActive(channelId, active, workspaceId);
    await this.log(workspaceId, actor, `extension.webhook.${active ? 'enable' : 'disable'}`, 'webhook', channelId);
    return updated;
  }

  async testWebhook(workspaceId: number, channelId: number, actor: ExtensionActor) {
    // A blocked channel must not even queue a test: the worker would retire it and the
    // operator would see a success toast for a message that never left.
    await this.policy.assertAllowed(workspaceId, 'webhook');
    const result = await this.webhooks.test(channelId, workspaceId);
    await this.log(workspaceId, actor, 'extension.webhook.test', 'webhook', channelId);
    return result;
  }

  async rotateWebhookSecret(workspaceId: number, channelId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'webhook');
    const result = await this.webhooks.rotateSecret(channelId, workspaceId);
    await this.log(workspaceId, actor, 'extension.webhook.rotate-secret', 'webhook', channelId);
    return result;
  }

  async removeWebhook(workspaceId: number, channelId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'webhook');
    const removed = await this.webhooks.remove(channelId, workspaceId);
    await this.log(workspaceId, actor, 'extension.webhook.delete', 'webhook', channelId);
    return removed;
  }

  async createEmail(workspaceId: number, body: EmailSubscriptionInput, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'email');
    const created = await this.email.create({
      name: body.name,
      recipients: body.recipients,
      events: body.events,
      severities: body.severities,
      serverId: body.serverId ?? null,
      workspaceId,
    });
    await this.log(workspaceId, actor, 'extension.email.create', 'email', created.id, {
      name: created.name,
      recipients: created.recipients.length,
      events: created.events,
    });
    return created;
  }

  async updateEmail(workspaceId: number, channelId: number, body: EmailSubscriptionInput, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'email');
    const updated = await this.email.update(channelId, body, workspaceId);
    await this.log(workspaceId, actor, 'extension.email.update', 'email', channelId, {
      name: updated.name,
      recipients: updated.recipients.length,
      events: updated.events,
    });
    return updated;
  }

  async setEmailActive(workspaceId: number, channelId: number, active: boolean, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'email');
    const updated = await this.email.setActive(channelId, active, workspaceId);
    await this.log(workspaceId, actor, `extension.email.${active ? 'enable' : 'disable'}`, 'email', channelId);
    return updated;
  }

  async testEmail(workspaceId: number, channelId: number, actor: ExtensionActor) {
    await this.policy.assertAllowed(workspaceId, 'email');
    const result = await this.email.test(channelId, workspaceId);
    await this.log(workspaceId, actor, 'extension.email.test', 'email', channelId);
    return result;
  }

  async removeEmail(workspaceId: number, channelId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'email');
    const removed = await this.email.remove(channelId, workspaceId);
    await this.log(workspaceId, actor, 'extension.email.delete', 'email', channelId);
    return removed;
  }

  async createEmailServer(workspaceId: number, body: EmailServerInput, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'email');
    const server = await this.emailServers.create(workspaceId, body);
    await this.log(workspaceId, actor, 'extension.email-server.create', 'email-server', server.id, {
      name: server.name,
      host: server.host,
      port: server.port,
    });
    return server;
  }

  async updateEmailServer(workspaceId: number, serverId: number, body: EmailServerInput, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    const server = await this.emailServers.update(serverId, workspaceId, body);
    await this.log(workspaceId, actor, 'extension.email-server.update', 'email-server', serverId, {
      name: server.name,
      host: server.host,
      port: server.port,
      active: server.active,
    });
    return server;
  }

  async removeEmailServer(workspaceId: number, serverId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    const removed = await this.emailServers.remove(serverId, workspaceId);
    await this.log(workspaceId, actor, 'extension.email-server.delete', 'email-server', serverId);
    return removed;
  }

  async testEmailServer(workspaceId: number, serverId: number, actor: ExtensionActor) {
    await this.requireWorkspace(workspaceId);
    const server = await this.emailServers.verify(serverId, workspaceId);
    await this.log(workspaceId, actor, 'extension.email-server.test', 'email-server', serverId, {
      host: server.host,
      port: server.port,
    });
    return server;
  }

  async createTelegram(workspaceId: number, body: TelegramBody, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'telegram');
    const input: TelegramSubscriptionInput = {
      name: body.name,
      botId: body.botId,
      chatIds: body.chatIds,
      events: body.events,
      severities: body.severities,
      botToken: body.botToken,
      workspaceId,
    };
    const created = await this.telegram.create(input);
    await this.log(workspaceId, actor, 'extension.telegram.create', 'telegram', created.id, {
      name: created.name,
      botId: created.botId,
      chatIds: created.chatIds.length,
      events: created.events,
    });
    return created;
  }

  async createTelegramBot(workspaceId: number, body: TelegramBotBody, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'telegram');
    const bot = await this.telegramBots.create({
      name: body.name,
      botToken: body.botToken,
      workspaceId,
    });
    await this.log(workspaceId, actor, 'extension.telegram-bot.create', 'telegram-bot', bot.id, {
      name: bot.name,
      username: bot.username,
    });
    return bot;
  }

  async verifyTelegramBot(workspaceId: number, botId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    const bot = await this.telegramBots.verify(botId, workspaceId);
    await this.log(workspaceId, actor, 'extension.telegram-bot.verify', 'telegram-bot', botId, {
      username: bot.username,
    });
    return bot;
  }

  async removeTelegramBot(workspaceId: number, botId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'telegram');
    const removed = await this.telegramBots.remove(botId, workspaceId);
    await this.log(workspaceId, actor, 'extension.telegram-bot.delete', 'telegram-bot', botId);
    return removed;
  }

  /** Read-only: chats that recently talked to the bot, with names and avatars. */
  async listTelegramChats(workspaceId: number, botId: number) {
    await this.requireWorkspace(workspaceId);
    return this.telegramBots.listChats(botId, workspaceId);
  }

  /** Read-only: resolves chat IDs to display names through the bot's getChat. */
  async resolveTelegramChats(workspaceId: number, botId: number, chatIds: unknown) {
    await this.requireWorkspace(workspaceId);
    const ids = Array.isArray(chatIds)
      ? [...new Set(chatIds.map((id) => String(id).trim()).filter(Boolean))]
      : [];
    if (!ids.length || ids.length > 20) {
      throw new BadRequestException('provide between 1 and 20 chat IDs');
    }
    if (ids.some((id) => !/^-?\d{1,20}$/.test(id))) {
      throw new BadRequestException('chat IDs must be numeric');
    }
    return { results: await this.telegramBots.resolveChats(botId, workspaceId, ids) };
  }

  async updateTelegram(
    workspaceId: number,
    channelId: number,
    body: TelegramBody,
    actor: ExtensionActor,
  ) {
    await this.assertWritable(workspaceId);
    const updated = await this.telegram.update(channelId, {
      name: body.name,
      botId: body.botId,
      chatIds: body.chatIds,
      events: body.events,
      severities: body.severities,
      botToken: body.botToken,
    }, workspaceId);
    await this.log(workspaceId, actor, 'extension.telegram.update', 'telegram', channelId, {
      name: updated.name,
      botId: updated.botId,
      chatIds: updated.chatIds.length,
      events: updated.events,
    });
    return updated;
  }

  async setTelegramActive(workspaceId: number, channelId: number, active: boolean, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'telegram');
    const updated = await this.telegram.setActive(channelId, active, workspaceId);
    await this.log(workspaceId, actor, `extension.telegram.${active ? 'enable' : 'disable'}`, 'telegram', channelId);
    return updated;
  }

  async testTelegram(workspaceId: number, channelId: number, actor: ExtensionActor) {
    await this.policy.assertAllowed(workspaceId, 'telegram');
    const result = await this.telegram.test(channelId, undefined, workspaceId);
    await this.log(workspaceId, actor, 'extension.telegram.test', 'telegram', channelId);
    return result;
  }

  async removeTelegram(workspaceId: number, channelId: number, actor: ExtensionActor) {
    await this.assertWritable(workspaceId);
    await this.policy.assertAllowed(workspaceId, 'telegram');
    const removed = await this.telegram.remove(channelId, workspaceId);
    await this.log(workspaceId, actor, 'extension.telegram.delete', 'telegram', channelId);
    return removed;
  }

  private async requireWorkspace(workspaceId: number): Promise<WorkspaceEntity> {
    const workspace = await this.workspaces.findOne({ where: { id: workspaceId } });
    if (!workspace) throw new NotFoundException(`department #${workspaceId} not found`);
    return workspace;
  }

  private async assertWritable(workspaceId: number): Promise<WorkspaceEntity> {
    const workspace = await this.requireWorkspace(workspaceId);
    if (workspace.status === 'archived') {
      throw new BadRequestException('This department is archived; extensions are read-only');
    }
    return workspace;
  }

  private async log(
    workspaceId: number,
    actor: ExtensionActor,
    action: string,
    targetType: string,
    targetId: number,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.audit.record({
      workspaceId,
      actorUserId: actor.id ?? null,
      actorUsername: actor.username ?? 'console',
      action,
      targetType,
      targetId,
      metadata,
    });
  }
}
