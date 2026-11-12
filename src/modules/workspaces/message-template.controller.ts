import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import type { ScopeViewer } from '../auth/user-scope.service';
import { ConsoleAccess, Permissions } from '../auth/decorators';
import { EMAIL_TEMPLATE_VARIABLES, buildEmailTemplate } from '../delivery/email-template';
import { describeEmailEvent, escapeHtml } from '../delivery/email-events';
import { WEBHOOK_EVENTS } from '../delivery/webhook-events';
import { AuditService } from '../audit/audit.service';
import { EMAIL_TEMPLATE_CATEGORIES, WorkspaceSmtpSettingsService } from '../workspace-settings/workspace-smtp-settings.service';
import type { CategoryTemplateView } from '../workspace-settings/workspace-smtp-settings.service';
import {
  TELEGRAM_TEMPLATE_MAX,
  TELEGRAM_TEMPLATE_VARIABLES,
  WorkspaceTelegramSettingsService,
} from '../workspace-settings/workspace-telegram-settings.service';

interface MessageTemplatePatch {
  /** Event category for an email override; omitted writes the department default. */
  category?: string;
  /** Exact event for a per-event override; wins over category. */
  event?: string;
  channel?: 'email' | 'telegram';
  subjectTemplate?: string | null;
  htmlTemplate?: string | null;
  telegramTemplate?: string | null;
}

export interface MessageTemplateView {
  workspace: { id: number; name: string; slug: string };
  email: {
    /** A relay resolves for this department, so the message can actually leave. */
    ready: boolean;
    source: 'department' | 'platform' | 'none';
    subjectTemplate: string | null;
    htmlTemplate: string | null;
    categories: CategoryTemplateView[];
    events: Record<string, { name: string; subjectTemplate: string | null; htmlTemplate: string | null; updatedAt: string | null; updatedBy: string | null }>;
    updatedAt: string | null;
    updatedBy: string | null;
  };
  telegram: {
    textTemplate: string | null;
    events: Record<string, { name: string; textTemplate: string; updatedAt: string | null; updatedBy: string | null }>;
    updatedAt: string | null;
    updatedBy: string | null;
  };
  catalog: { key: string; events: { name: string; description: string }[] }[];
  variables: { email: readonly string[]; telegram: readonly string[] };
  telegramMaxLength: number;
}

/**
 * The message wording a department administrator owns.
 *
 * Deliberately separate from `/workspaces/:id/extensions/smtp`, which carries relay
 * credentials and stays a platform decision: this route reads and writes wording only.
 * A department administrator may reword its own notifications, never point them at a
 * relay, a bot or a webhook.
 */
@ConsoleAccess()
@Controller('workspaces')
export class MessageTemplateController {
  constructor(
    private readonly smtp: WorkspaceSmtpSettingsService,
    private readonly telegram: WorkspaceTelegramSettingsService,
    private readonly audit: AuditService,
    @InjectRepository(MembershipEntity)
    private readonly memberships: Repository<MembershipEntity>,
    @InjectRepository(WorkspaceEntity)
    private readonly workspaces: Repository<WorkspaceEntity>,
  ) {}

  @Permissions('settings:view')
  @Get(':id/smtp')
  async smtpView(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: ScopeViewer },
  ) {
    await this.assertMember(req.user, id);
    return this.smtp.view(id);
  }

  /**
   * A department manager may point its own notifications at a relay. The
   * wording and the relay belong to the same department, so they live behind
   * the same membership check and are audited together.
   */
  @Permissions('settings:manage')
  @Patch(':id/smtp')
  async smtpUpdate(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    await this.assertMember(req.user, id, true);
    const patch = {
      ...(body.enabled === undefined ? {} : { enabled: Boolean(body.enabled) }),
      ...(body.host === undefined ? {} : { host: body.host === null ? null : String(body.host) }),
      ...(body.port === undefined ? {} : { port: Number(body.port) }),
      ...(body.secure === undefined ? {} : { secure: Boolean(body.secure) }),
      ...(body.username === undefined ? {} : { username: body.username === null ? null : String(body.username) }),
      ...(body.password === undefined ? {} : { password: body.password === null ? null : String(body.password) }),
      ...(body.fromAddress === undefined ? {} : { fromAddress: body.fromAddress === null ? null : String(body.fromAddress) }),
    };
    const view = await this.smtp.update(id, patch, req.user.username ?? null);
    await this.audit.record({
      workspaceId: id,
      actorUserId: req.user.id,
      actorUsername: req.user.username ?? undefined,
      action: 'workspace.smtp.update',
      targetType: 'workspace',
      targetId: id,
      metadata: { host: view.host, port: view.port, fromAddress: view.fromAddress },
    });
    return view;
  }

  @Permissions('settings:manage')
  @Delete(':id/smtp')
  async smtpReset(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    await this.assertMember(req.user, id, true);
    const view = await this.smtp.reset(id);
    await this.audit.record({
      workspaceId: id,
      actorUserId: req.user.id,
      actorUsername: req.user.username ?? undefined,
      action: 'workspace.smtp.reset',
      targetType: 'workspace',
      targetId: id,
      metadata: {},
    });
    return view;
  }

  @Permissions('settings:manage')
  @Post(':id/smtp/test')
  async smtpTest(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    await this.assertMember(req.user, id, true);
    return this.smtp.verify(id);
  }

  @Permissions('settings:manage')
  @Post(':id/smtp/send-test')
  async smtpSendTest(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { to?: string },
    @Req() req: { user: ScopeViewer & { username?: string } },
  ) {
    await this.assertMember(req.user, id, true);
    return this.smtp.sendTest(id, String(body.to ?? ''), undefined);
  }

  @Permissions('settings:view')
  @Get(':id/message-template')
  async view(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: ScopeViewer },
  ): Promise<MessageTemplateView> {
    await this.assertMember(req.user, id);
    return this.snapshot(id);
  }

  @Permissions('settings:manage')
  @Patch(':id/message-template')
  async save(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: MessageTemplatePatch,
    @Req() req: { user: ScopeViewer & { username?: string } },
  ): Promise<MessageTemplateView> {
    await this.assertMember(req.user, id, true);

    if (body.event !== undefined) {
      if (!WEBHOOK_EVENTS.some((entry) => entry.name === body.event)) {
        throw new BadRequestException('Unknown event name');
      }
      if (body.channel === 'telegram') {
        await this.telegram.saveEvent(id, body.event, body.telegramTemplate ?? null, req.user.username ?? null);
      } else {
        await this.smtp.updateEvent(id, body.event, {
          ...(body.subjectTemplate === undefined ? {} : { subjectTemplate: body.subjectTemplate }),
          ...(body.htmlTemplate === undefined ? {} : { htmlTemplate: body.htmlTemplate }),
        }, req.user.username ?? null);
      }
    } else if (body.category !== undefined) {
      await this.smtp.updateCategory(id, body.category, {
        ...(body.subjectTemplate === undefined ? {} : { subjectTemplate: body.subjectTemplate }),
        ...(body.htmlTemplate === undefined ? {} : { htmlTemplate: body.htmlTemplate }),
      }, req.user.username ?? null);
    } else if (body.subjectTemplate !== undefined || body.htmlTemplate !== undefined) {
      await this.smtp.update(id, {
        ...(body.subjectTemplate === undefined ? {} : { subjectTemplate: body.subjectTemplate }),
        ...(body.htmlTemplate === undefined ? {} : { htmlTemplate: body.htmlTemplate }),
      }, req.user.username ?? null);
    }
    if (body.telegramTemplate !== undefined) {
      await this.telegram.save(id, { textTemplate: body.telegramTemplate }, req.user.username ?? null);
    }

    await this.audit.record({
      workspaceId: id,
      actorUserId: req.user.id,
      actorUsername: req.user.username ?? undefined,
      action: 'workspace.template.update',
      targetType: 'workspace',
      targetId: id,
      metadata: {
        email: body.subjectTemplate !== undefined || body.htmlTemplate !== undefined,
        category: body.category ?? null,
        telegram: body.telegramTemplate !== undefined,
      },
    });
    return this.snapshot(id);
  }

  @Permissions('settings:manage')
  @Post(':id/message-template/preview')
  async preview(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { channel?: 'email' | 'telegram'; event?: string; subjectTemplate?: string | null; htmlTemplate?: string | null; textTemplate?: string | null },
    @Req() req: { user: ScopeViewer },
  ): Promise<{ event: string; subject: string | null; html: string | null; text: string | null }> {
    await this.assertMember(req.user, id, true);
    const definition = WEBHOOK_EVENTS.find((entry) => entry.name === body.event);
    if (!definition) throw new BadRequestException('Unknown event name');
    const payload = definition.example;
    const description = describeEmailEvent(definition.name, payload);

    if (body.channel === 'telegram') {
      // An empty draft previews what would be sent: the workspace body, then the
      // event's own title and summary.
      const workspaceBody = body.textTemplate ?? (await this.telegram.template(id));
      const values: Record<string, string> = {
        title: description.title,
        summary: description.summary,
        event: definition.name,
        severity: String((payload as Record<string, unknown>).severity ?? ''),
        cveId: String((payload as Record<string, unknown>).cveId ?? ''),
        cvssScore: String((payload as Record<string, unknown>).cvssScore ?? ''),
        source: String((payload as Record<string, unknown>).source ?? ''),
      };
      const text = String(workspaceBody ?? '').replace(/\{\{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*\}\}/g, (_match, key: string) => values[key] ?? '');
      return {
        event: definition.name,
        subject: null,
        html: null,
        text: text || `${description.title}\n\n${description.summary}`,
      };
    }

    // Same idea for email: an empty draft shows the department default, and a
    // department without a template still previews the built-in wording.
    let subjectTemplate = body.subjectTemplate ?? null;
    let htmlTemplate = body.htmlTemplate ?? null;
    if (!subjectTemplate && !htmlTemplate) {
      const fallback = await this.smtp.template(id);
      subjectTemplate = fallback.subjectTemplate;
      htmlTemplate = fallback.htmlTemplate;
    }
    const content = buildEmailTemplate({
      event: definition.name,
      deliveryId: 'preview',
      attempt: 1,
      sentAt: new Date().toISOString(),
      payload,
    }, { subject: subjectTemplate, html: htmlTemplate });
    const fallbackHtml = '<div style="font:14px/1.65 system-ui,-apple-system,Segoe UI,sans-serif;color:#1f2937;padding:18px">'
      + `<h2 style="margin:0 0 8px;font-size:18px">${escapeHtml(description.title)}</h2>`
      + `<p style="margin:0;color:#4b5563">${escapeHtml(description.summary)}</p></div>`;
    return {
      event: definition.name,
      subject: content.subject || description.title,
      html: content.html || fallbackHtml,
      text: null,
    };
  }

  private async snapshot(id: number): Promise<MessageTemplateView> {
    const workspace = await this.workspaces.findOne({ where: { id } });
    if (!workspace) throw new NotFoundException(`Workspace ${id} not found`);
    const email = await this.smtp.view(id);
    const telegram = await this.telegram.view(id);
    return {
      workspace: { id: workspace.id, name: workspace.name, slug: workspace.slug },
      email: {
        ready: email.configured,
        source: email.source,
        subjectTemplate: email.subjectTemplate,
        htmlTemplate: email.htmlTemplate,
        categories: email.categories,
        events: email.events,
        updatedAt: email.updatedAt,
        updatedBy: email.updatedBy,
      },
      telegram: {
        textTemplate: telegram.textTemplate,
        events: telegram.events,
        updatedAt: telegram.updatedAt,
        updatedBy: telegram.updatedBy,
      },
      catalog: EMAIL_TEMPLATE_CATEGORIES.map((category) => ({
        key: category,
        events: WEBHOOK_EVENTS.filter((entry) => entry.category === category).map((entry) => ({
          name: entry.name,
          description: entry.description,
        })),
      })),
      variables: { email: EMAIL_TEMPLATE_VARIABLES, telegram: TELEGRAM_TEMPLATE_VARIABLES },
      telegramMaxLength: TELEGRAM_TEMPLATE_MAX,
    };
  }

  /**
   * A platform administrator reaches every department. Everyone else must hold a
   * live membership of this exact department; the route id is never trusted on its
   * own, so a manager cannot reword another tenant's notifications by guessing ids.
   * For a write, the membership of that department must itself carry the right,
   * because the session's permissions belong to whichever department it is acting in.
   */
  private async assertMember(actor: ScopeViewer, workspaceId: number, write = false): Promise<void> {
    if (actor.role === 'admin') return;
    const membership = await this.memberships.findOne({
      where: { userId: actor.id, workspaceId, isActive: true },
    });
    if (!membership) throw new ForbiddenException('This department is outside your membership');
    if (membership.expiresAt && membership.expiresAt.getTime() <= Date.now()) {
      throw new ForbiddenException('This department is outside your membership');
    }
    if (write && membership.role !== 'manager' && !membership.permissions.includes('settings:manage')) {
      throw new ForbiddenException('Rewording this department requires a department administrator');
    }
  }
}
