import { BadRequestException, Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { createTransport } from 'nodemailer';
import { Repository } from 'typeorm';
import { openSecret, parseEncryptionKey, sealSecret } from '../../core/crypto/aes-gcm';
import { WorkspaceSmtpSettingsEntity } from '../../core/entities/workspace-smtp-settings.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import type { EmailBrandContext } from '../delivery/email-brand';
import { buildEmailTemplate } from '../delivery/email-template';
import {
  XEANDER_EMAIL_TEST_HTML,
  XEANDER_EMAIL_TEST_SUBJECT,
} from '../delivery/xeander-integration-templates';
import { builtInFindingTemplate } from '../delivery/finding-on-asset-template';
import { WEBHOOK_EVENTS, type WebhookEventCategory } from '../delivery/webhook-events';

export interface EventTemplateView {
  name: string;
  subjectTemplate: string | null;
  htmlTemplate: string | null;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface CategoryTemplateView {
  key: string;
  eventCount: number;
  subjectTemplate: string | null;
  htmlTemplate: string | null;
  updatedAt: string | null;
  updatedBy: string | null;
}

/**
 * Categories that can actually arrive by email. Derived from the event catalog so
 * a card never exists for a category no event can produce.
 */
export const EMAIL_TEMPLATE_CATEGORIES: WebhookEventCategory[] = [
  ...new Set(WEBHOOK_EVENTS.map((event) => event.category)),
].filter((category) => category !== 'scan' && category !== 'vault');

export function eventCategory(event: string): WebhookEventCategory | null {
  return WEBHOOK_EVENTS.find((entry) => entry.name === event)?.category ?? null;
}

export interface SmtpSettingsView {
  workspaceId: number;
  configured: boolean;
  source: 'department' | 'platform' | 'none';
  enabled: boolean;
  host: string | null;
  port: number;
  secure: boolean;
  username: string | null;
  hasPassword: boolean;
  fromAddress: string | null;
  subjectTemplate: string | null;
  htmlTemplate: string | null;
  /** Per-category overrides, one entry per event category. */
  categories: CategoryTemplateView[];
  /** Per-event overrides keyed by event name. */
  events: Record<string, EventTemplateView>;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface SmtpSettingsPatch {
  enabled?: boolean;
  host?: string | null;
  port?: number;
  secure?: boolean;
  username?: string | null;
  /** `null` clears the stored password; a string replaces it; undefined keeps it. */
  password?: string | null;
  fromAddress?: string | null;
  subjectTemplate?: string | null;
  htmlTemplate?: string | null;
}

export interface ResolvedSmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  subjectTemplate: string | null;
  htmlTemplate: string | null;
  version: string;
  source: 'department' | 'platform' | 'server';
}

const FROM_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Resolves which SMTP relay a department's email channels use.
 *
 * The platform relay from the environment is the default. A department row takes over
 * only when it is enabled and has both a host and a From address, so a half-filled row
 * can never turn working mail into failing mail.
 */
@Injectable()
export class WorkspaceSmtpSettingsService {
  private readonly encryptionKey: Buffer | null;

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(WorkspaceSmtpSettingsEntity)
    private readonly repo: Repository<WorkspaceSmtpSettingsEntity>,
    @Optional() @InjectRepository(WorkspaceEntity)
    private readonly workspaces?: Repository<WorkspaceEntity>,
  ) {
    this.encryptionKey = parseEncryptionKey(config.get<string>('encryption.secretKey') ?? '');
  }

  private async loadBrand(workspaceId: number): Promise<EmailBrandContext> {
    if (!this.workspaces) {
      return { departmentName: 'Xeander', logoDataUrl: null };
    }
    const row = await this.workspaces.findOne({
      where: { id: workspaceId },
      select: ['id', 'name', 'logoDataUrl'],
    });
    return {
      departmentName: (row?.name ?? '').trim() || 'Xeander',
      logoDataUrl: row?.logoDataUrl ?? null,
    };
  }

  private platform(): { host: string; port: number; secure: boolean; user: string; pass: string; from: string } {
    return {
      host: this.config.get<string>('email.host') ?? '',
      port: this.config.get<number>('email.port') ?? 587,
      secure: this.config.get<boolean>('email.secure') ?? false,
      user: this.config.get<string>('email.user') ?? '',
      pass: this.config.get<string>('email.pass') ?? '',
      from: this.config.get<string>('email.from') ?? '',
    };
  }

  async row(workspaceId: number): Promise<WorkspaceSmtpSettingsEntity | null> {
    return this.repo.findOne({ where: { workspaceId } });
  }

  async view(workspaceId: number): Promise<SmtpSettingsView> {
    const row = await this.row(workspaceId);
    const platform = this.platform();
    const departmentReady = Boolean(row?.enabled && row.host && row.fromAddress);
    const platformReady = Boolean(platform.host && platform.from);
    return {
      workspaceId,
      configured: departmentReady || platformReady,
      source: departmentReady ? 'department' : platformReady ? 'platform' : 'none',
      enabled: Boolean(row?.enabled),
      host: row?.host ?? platform.host ?? null,
      port: row?.port ?? platform.port,
      secure: row?.secure ?? platform.secure,
      username: row?.username ?? (platform.user || null),
      hasPassword: Boolean(row?.passwordEncrypted) || Boolean(platform.pass),
      fromAddress: row?.fromAddress ?? (platform.from || null),
      subjectTemplate: row?.subjectTemplate ?? null,
      htmlTemplate: row?.htmlTemplate ?? null,
      categories: this.categoryViews(row),
      events: this.eventViews(row),
      updatedAt: row?.updatedAt ? row.updatedAt.toISOString() : null,
      updatedBy: row?.updatedBy ?? null,
    };
  }

  /** The relay a department email channel should use, or null when none is usable. */
  async resolve(workspaceId: number | null): Promise<ResolvedSmtpConfig | null> {
    const platform = this.platform();
    if (workspaceId !== null) {
      const row = await this.row(workspaceId);
      if (row?.enabled && row.host && row.fromAddress) {
        let pass = '';
        if (row.passwordEncrypted) {
          if (!this.encryptionKey) {
            throw new BadRequestException(
              'ENCRYPTION_SECRET_KEY must be configured before a department SMTP password can be used',
            );
          }
          pass = openSecret(this.encryptionKey, row.passwordEncrypted);
        }
        return {
          host: row.host,
          port: row.port,
          secure: row.secure,
          user: row.username ?? '',
          pass,
          from: row.fromAddress,
          subjectTemplate: row.subjectTemplate,
          htmlTemplate: row.htmlTemplate,
          version: row.updatedAt ? row.updatedAt.toISOString() : String(row.port),
          source: 'department',
        };
      }
    }
    if (platform.host && platform.from) {
      return {
        ...platform,
        subjectTemplate: null,
        htmlTemplate: null,
        version: 'platform',
        source: 'platform',
      };
    }
    return null;
  }

  async update(workspaceId: number, patch: SmtpSettingsPatch, actor: string | null): Promise<SmtpSettingsView> {
    const platform = this.platform();
    const row = (await this.row(workspaceId)) ?? this.repo.create({
      workspaceId,
      enabled: false,
      host: null,
      port: platform.port,
      secure: platform.secure,
      username: null,
      passwordEncrypted: null,
      fromAddress: null,
    });

    if (patch.enabled !== undefined) row.enabled = Boolean(patch.enabled);
    if (patch.host !== undefined) row.host = this.normalizeHost(patch.host);
    if (patch.port !== undefined) {
      const port = Number(patch.port);
      if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new BadRequestException('port must be a whole number between 1 and 65535');
      }
      row.port = port;
    }
    if (patch.secure !== undefined) row.secure = Boolean(patch.secure);
    if (patch.username !== undefined) {
      const username = patch.username === null ? '' : String(patch.username).trim();
      if (username.length > 320) throw new BadRequestException('username is too long');
      row.username = username || null;
    }
    if (patch.fromAddress !== undefined) {
      const from = patch.fromAddress === null ? '' : String(patch.fromAddress).trim();
      if (from && (!FROM_PATTERN.test(from) || from.length > 320)) {
        throw new BadRequestException('fromAddress must be a valid email address');
      }
      row.fromAddress = from || null;
    }
    if (patch.subjectTemplate !== undefined) {
      const subject = patch.subjectTemplate === null ? '' : String(patch.subjectTemplate).trim();
      if (subject.length > 300) {
        throw new BadRequestException('subjectTemplate cannot exceed 300 characters');
      }
      row.subjectTemplate = subject || null;
    }
    if (patch.htmlTemplate !== undefined) {
      const html = patch.htmlTemplate === null ? '' : String(patch.htmlTemplate);
      if (html.length > 50_000) {
        throw new BadRequestException('htmlTemplate cannot exceed 50000 characters');
      }
      row.htmlTemplate = html.trim() || null;
    }
    if (patch.password !== undefined) {
      if (patch.password === null || patch.password === '') {
        row.passwordEncrypted = null;
      } else {
        const password = String(patch.password);
        if (password.length > 512) throw new BadRequestException('password is too long');
        if (!this.encryptionKey) {
          throw new BadRequestException(
            'ENCRYPTION_SECRET_KEY must be configured before a department SMTP password can be stored',
          );
        }
        row.passwordEncrypted = sealSecret(this.encryptionKey, password);
      }
    }

    if (row.enabled && (!row.host || !row.fromAddress)) {
      throw new BadRequestException('host and fromAddress are required before the relay can be enabled');
    }

    row.updatedBy = actor;
    await this.repo.save(row);
    return this.view(workspaceId);
  }

  /** Back to the platform relay: removes the row and the stored password. */
  async reset(workspaceId: number): Promise<SmtpSettingsView> {
    await this.repo.delete({ workspaceId });
    return this.view(workspaceId);
  }

  /** The department's message template, independent of which relay sends it. */
  async template(workspaceId: number | null): Promise<{ subjectTemplate: string | null; htmlTemplate: string | null }> {
    if (workspaceId === null) return { subjectTemplate: null, htmlTemplate: null };
    const row = await this.row(workspaceId);
    return {
      subjectTemplate: row?.subjectTemplate ?? null,
      htmlTemplate: row?.htmlTemplate ?? null,
    };
  }

  private eventViews(row: WorkspaceSmtpSettingsEntity | null): Record<string, EventTemplateView> {
    const entries = row?.eventTemplates ?? {};
    return Object.fromEntries(Object.entries(entries).map(([name, entry]) => [name, {
      name,
      subjectTemplate: entry.subject ?? null,
      htmlTemplate: entry.html ?? null,
      updatedAt: entry.updatedAt ?? null,
      updatedBy: entry.updatedBy ?? null,
    }]));
  }

  /** The wording for exactly this event, or nulls when the event has no override. */
  async eventTemplate(
    workspaceId: number | null,
    event: string,
  ): Promise<{ subjectTemplate: string | null; htmlTemplate: string | null }> {
    if (workspaceId === null) return { subjectTemplate: null, htmlTemplate: null };
    const row = await this.row(workspaceId);
    const entry = row?.eventTemplates?.[event];
    return {
      subjectTemplate: entry?.subject ?? null,
      htmlTemplate: entry?.html ?? null,
    };
  }

  /** Writes one event override; an empty subject and body clears it. */
  async updateEvent(
    workspaceId: number,
    event: string,
    patch: { subjectTemplate?: string | null; htmlTemplate?: string | null },
    actor: string | null,
  ): Promise<SmtpSettingsView> {
    if (!WEBHOOK_EVENTS.some((entry) => entry.name === event)) {
      throw new BadRequestException('Unknown event name');
    }
    const row = (await this.row(workspaceId)) ?? this.repo.create({
      workspaceId,
      enabled: false,
      host: null,
      port: this.platform().port,
      secure: this.platform().secure,
      username: null,
      passwordEncrypted: null,
      fromAddress: null,
      categoryTemplates: {},
      eventTemplates: {},
    });
    const templates = { ...(row.eventTemplates ?? {}) };
    const current = templates[event] ?? { subject: null, html: null, updatedAt: new Date().toISOString(), updatedBy: null };
    if (patch.subjectTemplate !== undefined) {
      const subject = patch.subjectTemplate === null ? '' : String(patch.subjectTemplate).trim();
      if (subject.length > 300) throw new BadRequestException('subjectTemplate cannot exceed 300 characters');
      current.subject = subject || null;
    }
    if (patch.htmlTemplate !== undefined) {
      const html = patch.htmlTemplate === null ? '' : String(patch.htmlTemplate);
      if (html.length > 50_000) throw new BadRequestException('htmlTemplate cannot exceed 50000 characters');
      current.html = html.trim() || null;
    }
    if (!current.subject && !current.html) delete templates[event];
    else {
      current.updatedAt = new Date().toISOString();
      current.updatedBy = actor;
      templates[event] = current;
    }
    row.eventTemplates = templates;
    row.updatedBy = actor;
    await this.repo.save(row);
    return this.view(workspaceId);
  }

  private categoryViews(row: WorkspaceSmtpSettingsEntity | null): CategoryTemplateView[] {
    return EMAIL_TEMPLATE_CATEGORIES.map((category) => {
      const entry = row?.categoryTemplates?.[category];
      return {
        key: category,
        eventCount: WEBHOOK_EVENTS.filter((event) => event.category === category).length,
        subjectTemplate: entry?.subject ?? null,
        htmlTemplate: entry?.html ?? null,
        updatedAt: entry?.updatedAt ?? null,
        updatedBy: entry?.updatedBy ?? null,
      };
    });
  }

  /**
   * The wording for one event: its category override when set, otherwise the
   * department default. A lookup failure must not stop mail, so callers treat a
   * null pair as "use the built-in wording".
   */
  async templateForEvent(
    workspaceId: number | null,
    event: string,
  ): Promise<{ subjectTemplate: string | null; htmlTemplate: string | null }> {
    const builtIn = builtInFindingTemplate(event);
    if (workspaceId === null) {
      return builtIn
        ? { subjectTemplate: builtIn.subjectTemplate, htmlTemplate: builtIn.htmlTemplate }
        : { subjectTemplate: null, htmlTemplate: null };
    }
    const row = await this.row(workspaceId);
    const perEvent = row?.eventTemplates?.[event];
    if (perEvent && (perEvent.subject || perEvent.html)) {
      return { subjectTemplate: perEvent.subject ?? null, htmlTemplate: perEvent.html ?? null };
    }
    const category = eventCategory(event);
    const entry = category ? row?.categoryTemplates?.[category] : undefined;
    if (entry && (entry.subject || entry.html)) {
      return { subjectTemplate: entry.subject ?? null, htmlTemplate: entry.html ?? null };
    }
    if (row?.subjectTemplate || row?.htmlTemplate) {
      return {
        subjectTemplate: row.subjectTemplate ?? null,
        htmlTemplate: row.htmlTemplate ?? null,
      };
    }
    return builtIn
      ? { subjectTemplate: builtIn.subjectTemplate, htmlTemplate: builtIn.htmlTemplate }
      : { subjectTemplate: null, htmlTemplate: null };
  }

  /** Writes one category override; an empty subject and body clears it. */
  async updateCategory(
    workspaceId: number,
    category: string,
    patch: { subjectTemplate?: string | null; htmlTemplate?: string | null },
    actor: string | null,
  ): Promise<SmtpSettingsView> {
    if (!EMAIL_TEMPLATE_CATEGORIES.includes(category as WebhookEventCategory)) {
      throw new BadRequestException('Unknown email category');
    }
    const row = (await this.row(workspaceId)) ?? this.repo.create({
      workspaceId,
      enabled: false,
      host: null,
      port: this.platform().port,
      secure: this.platform().secure,
      username: null,
      passwordEncrypted: null,
      fromAddress: null,
      categoryTemplates: {},
    });
    const templates = { ...(row.categoryTemplates ?? {}) };
    const current = templates[category] ?? { subject: null, html: null, updatedAt: new Date().toISOString(), updatedBy: null };
    if (patch.subjectTemplate !== undefined) {
      const subject = patch.subjectTemplate === null ? '' : String(patch.subjectTemplate).trim();
      if (subject.length > 300) throw new BadRequestException('subjectTemplate cannot exceed 300 characters');
      current.subject = subject || null;
    }
    if (patch.htmlTemplate !== undefined) {
      const html = patch.htmlTemplate === null ? '' : String(patch.htmlTemplate);
      if (html.length > 50_000) throw new BadRequestException('htmlTemplate cannot exceed 50000 characters');
      current.html = html.trim() || null;
    }
    if (!current.subject && !current.html) delete templates[category];
    else {
      current.updatedAt = new Date().toISOString();
      current.updatedBy = actor;
      templates[category] = current;
    }
    row.categoryTemplates = templates;
    row.updatedBy = actor;
    await this.repo.save(row);
    return this.view(workspaceId);
  }

  /**
   * Opens a real connection and authenticates, without sending a message.
   *
   * A hostname that resolves but never speaks SMTP (a common typo) otherwise shows up
   * only as "Connection timeout" in the delivery log, long after the operator saved it.
   * This turns that into an immediate, readable answer.
   */
  async verify(workspaceId: number): Promise<{ ok: true; host: string; port: number }> {
    const relay = await this.resolve(workspaceId);
    if (!relay) throw new BadRequestException('No SMTP relay is configured for this department or the platform');
    const timeout = this.config.get<number>('email.timeoutMs') ?? 10_000;
    const transport = createTransport({
      host: relay.host,
      port: relay.port,
      secure: relay.secure,
      auth: relay.user ? { user: relay.user, pass: relay.pass } : undefined,
      connectionTimeout: timeout,
      greetingTimeout: timeout,
      socketTimeout: timeout,
    });
    try {
      await transport.verify();
      return { ok: true, host: relay.host, port: relay.port };
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code ?? '')
        : '';
      const message = error instanceof Error ? error.message : 'unknown error';
      throw new BadRequestException(
        `SMTP check failed for ${relay.host}:${relay.port}${code ? ` (${code})` : ''}: ${message}`.slice(0, 300),
      );
    } finally {
      transport.close();
    }
  }

  /**
   * Sends the saved template to one address, synchronously, so the operator sees the
   * real result in their inbox instead of trusting a preview pane.
   */
  async sendTest(workspaceId: number, to: string, sample?: string): Promise<{ ok: true; host: string; port: number }> {
    const address = String(to || '').trim();
    if (!FROM_PATTERN.test(address) || address.length > 320) {
      throw new BadRequestException('a valid recipient address is required');
    }
    const relay = await this.resolve(workspaceId);
    if (!relay) {
      throw new BadRequestException('No SMTP relay is configured for this department or the platform');
    }
    const vulnerabilitySample = sample === 'vulnerability';
    const brand = await this.loadBrand(workspaceId);
    // Integration tests always use the Xeander branded template so a pasted report
    // or stale custom HTML cannot pollute the outbound identity check.
    const content = buildEmailTemplate(
      vulnerabilitySample
        ? {
            event: 'vulnerability.created',
            deliveryId: randomUUID(),
            attempt: 1,
            sentAt: new Date().toISOString(),
            payload: {
              cveId: 'CVE-2026-31842',
              vulnerabilityId: 31842,
              severity: 'critical',
              cvssScore: 9.8,
              source: 'nvd',
              published: new Date().toISOString(),
              description:
                'A crafted request reaches a public endpoint and executes a shell command without authentication. '
                + 'The affected component parses user-supplied input before validating its length, letting an '
                + 'unauthenticated attacker run code with the web server account. Apply the vendor update, or '
                + 'restrict access to the management interface until patching is possible.',
              cpes: [
                'cpe:2.3:a:acme:payment_gateway:3.1.2:*:*:*:*:*:*:*',
                'cpe:2.3:a:acme:payment_gateway:3.0.9:*:*:*:*:*:*:*',
                'cpe:2.3:a:acme:payment_api:2.4.0:*:*:*:*:*:*:*',
                'cpe:2.3:a:acme:payment_api:2.3.7:*:*:*:*:*:*:*',
                'cpe:2.3:o:acme:gateway_firmware:1.8.0:*:*:*:*:*:*:*',
                'cpe:2.3:a:acme:merchant_portal:5.1.0:*:*:*:*:*:*:*',
              ],
              cpeCount: 6,
            },
            brand,
          }
        : {
            event: 'integration.test',
            deliveryId: randomUUID(),
            attempt: 1,
            sentAt: new Date().toISOString(),
            payload: { test: true, note: 'SMTP channel verification' },
            brand,
          },
      { subject: XEANDER_EMAIL_TEST_SUBJECT, html: XEANDER_EMAIL_TEST_HTML },
    );
    const timeout = this.config.get<number>('email.timeoutMs') ?? 10_000;
    const transport = createTransport({
      host: relay.host,
      port: relay.port,
      secure: relay.secure,
      auth: relay.user ? { user: relay.user, pass: relay.pass } : undefined,
      connectionTimeout: timeout,
      greetingTimeout: timeout,
      socketTimeout: timeout,
    });
    try {
      await transport.sendMail({
        from: relay.from,
        to: address,
        subject: content.subject ?? `[${brand.departmentName}] Integration channel test`,
        text: `${brand.departmentName} integration channel test — this confirms the SMTP relay can deliver.`,
        ...(content.html ? { html: content.html } : {}),
      });
      return { ok: true, host: relay.host, port: relay.port };
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code ?? '')
        : '';
      const message = error instanceof Error ? error.message : 'unknown error';
      throw new BadRequestException(
        `Sending the test failed (${relay.host}:${relay.port})${code ? ` [${code}]` : ''}: ${message}`.slice(0, 300),
      );
    } finally {
      transport.close();
    }
  }

  private normalizeHost(raw: string | null): string | null {
    const value = raw === null ? '' : String(raw).trim();
    if (!value) return null;
    if (value.length > 255) throw new BadRequestException('host is too long');
    if (/[/\\\s]/.test(value) || value.includes('://')) {
      throw new BadRequestException('host must be a hostname without a scheme or path');
    }
    return value;
  }
}
