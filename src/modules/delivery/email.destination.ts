import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createTransport } from 'nodemailer';
import { Repository } from 'typeorm';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { INTEGRATION_TEST } from './delivery-destination';
import type { EmailBrandContext } from './email-brand';
import { buildEmailTemplate } from './email-template';
import { EmailServerService } from './email-server.service';
import { WorkspaceSmtpSettingsService, type ResolvedSmtpConfig } from '../workspace-settings/workspace-smtp-settings.service';
import type {
  DeliveryDestination,
  DeliveryRequest,
  DeliveryResult,
} from './delivery-destination';

export const SMTP_TRANSPORT = Symbol('SMTP_TRANSPORT');

export interface EmailMessage {
  from: string;
  to: string[];
  subject: string;
  text: string;
  html?: string;
  headers: Record<string, string>;
}

export interface EmailTransport {
  sendMail(message: EmailMessage): Promise<unknown>;
}

interface SmtpResult {
  accepted?: string[];
  rejected?: string[];
}

/** Sends integration events through the operator-configured SMTP relay. */
@Injectable()
export class EmailDestination implements DeliveryDestination {
  readonly kind = 'email';
  private transport?: EmailTransport;
  private readonly transports = new Map<string, EmailTransport>();

  constructor(
    private readonly config: ConfigService,
    @Optional() @Inject(SMTP_TRANSPORT) transport?: EmailTransport,
    @Optional() private readonly smtp?: WorkspaceSmtpSettingsService,
    @Optional() private readonly servers?: EmailServerService,
    @Optional() @InjectRepository(WorkspaceEntity) private readonly workspaces?: Repository<WorkspaceEntity>,
  ) {
    this.transport = transport;
  }

  async deliver(request: DeliveryRequest): Promise<DeliveryResult> {
    let relay: ResolvedSmtpConfig | null = null;
    if (this.smtp) {
      try {
        const workspaceId = request.workspaceId ?? null;
        const base = request.serverId != null && this.servers
          ? await this.servers.resolve(request.serverId, workspaceId)
          : await this.smtp.resolve(workspaceId);
        if (base) {
          // Category wording first, department default second, built-in last.
        const templates = await this.smtp.templateForEvent(workspaceId, request.event);
          relay = {
            ...base,
            subjectTemplate: templates.subjectTemplate,
            htmlTemplate: templates.htmlTemplate,
            source: (base as Partial<ResolvedSmtpConfig>).source ?? 'server',
          };
        }
      } catch (error) {
        return {
          ok: false,
          status: null,
          detail: error instanceof Error ? error.message : 'SMTP settings cannot be read',
          permanent: true,
        };
      }
    }
    const host = relay?.host ?? this.config.get<string>('email.host') ?? '';
    const port = relay?.port ?? this.config.get<number>('email.port') ?? 587;
    const from = relay?.from ?? this.config.get<string>('email.from') ?? '';
    if (!host || !from) {
      return {
        ok: false,
        status: null,
        detail: 'SMTP is not configured; set SMTP_HOST and SMTP_FROM',
        permanent: true,
      };
    }

    const recipients = [...new Set((request.recipients ?? []).map((item) => item.trim()).filter(Boolean))];
    if (recipients.length === 0) {
      return { ok: false, status: null, detail: 'email subscription has no recipients', permanent: true };
    }

    let message: EmailMessage;
    try {
      const brand = await this.loadBrand(request.workspaceId ?? null);
      message = this.messageFor(request, from, recipients, relay, brand);
    } catch {
      return { ok: false, status: null, detail: 'invalid email event payload', permanent: true };
    }

    try {
      const result = await this.getTransport(relay, host).sendMail(message) as SmtpResult;
      if ((result.rejected?.length ?? 0) > 0 && (result.accepted?.length ?? 0) === 0) {
        return {
          ok: false,
          status: null,
          detail: 'SMTP rejected every recipient',
          permanent: true,
        };
      }
      return { ok: true, status: null };
    } catch (error) {
      const code = this.errorCode(error);
      const permanent = code === 'EAUTH' || code === 'EENVELOPE' || code === 'EMESSAGE';
      return {
        ok: false,
        status: null,
        detail: code === 'EAUTH'
          ? `SMTP authentication failed at ${host}:${port}`
          : `email transport error (${host}:${port}): ${error instanceof Error ? error.message : String(error)}`.slice(0, 500),
        permanent,
      };
    }
  }

  private getTransport(relay: ResolvedSmtpConfig | null, host: string): EmailTransport {
    if (this.transport) {
      return this.transport;
    }
    const key = relay
      ? `${relay.host}|${relay.port}|${relay.secure}|${relay.user}|${relay.version}`
      : `platform|${host}`;
    const cached = this.transports.get(key);
    if (cached) return cached;

    const user = relay?.user ?? this.config.get<string>('email.user') ?? '';
    const timeout = this.config.get<number>('email.timeoutMs') ?? 10_000;
    const created = createTransport({
      host: relay?.host ?? host,
      port: relay?.port ?? this.config.get<number>('email.port') ?? 587,
      secure: relay?.secure ?? this.config.get<boolean>('email.secure') ?? false,
      auth: user
        ? { user, pass: relay?.pass ?? this.config.get<string>('email.pass') ?? '' }
        : undefined,
      connectionTimeout: timeout,
      greetingTimeout: timeout,
      socketTimeout: timeout,
    }) as unknown as EmailTransport;
    // Keyed by the relay identity, so a changed department relay is a new transport
    // rather than a stale connection to the previous server.
    this.transports.set(key, created);
    return created;
  }

  private async loadBrand(workspaceId: number | null): Promise<EmailBrandContext> {
    if (workspaceId == null || !this.workspaces) {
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

  private messageFor(
    request: DeliveryRequest,
    from: string,
    recipients: string[],
    relay: ResolvedSmtpConfig | null,
    brand: EmailBrandContext,
  ): EmailMessage {
    const envelope = JSON.parse(request.body) as {
      event?: unknown;
      sentAt?: unknown;
      data?: unknown;
    };
    const event = typeof envelope.event === 'string' ? envelope.event : request.event;
    const test = event === INTEGRATION_TEST;
    const sentAt = typeof envelope.sentAt === 'string' ? envelope.sentAt : new Date().toISOString();
    const payload = JSON.stringify(envelope.data ?? {}, null, 2);
    const truncated = payload.length > 50_000;
    const text = [
      test ? 'This is a CVEM integration test message.' : 'CVEM received an integration event.',
      '',
      `Department: ${brand.departmentName}`,
      `Event: ${event}`,
      `Delivery ID: ${request.deliveryId}`,
      `Attempt: ${request.attempt}`,
      `Sent at: ${sentAt}`,
      '',
      'Event payload:',
      truncated ? `${payload.slice(0, 50_000)}\n… truncated` : payload,
    ].join('\n');

    const template = buildEmailTemplate(
      {
        event,
        deliveryId: request.deliveryId,
        attempt: request.attempt,
        sentAt,
        payload: envelope.data ?? {},
        brand,
      },
      { subject: relay?.subjectTemplate, html: relay?.htmlTemplate },
    );

    return {
      from,
      to: recipients,
      subject: template.subject ?? (test
        ? `${brand.departmentName} integration test`
        : `${brand.departmentName}: ${event}`),
      text,
      ...(template.html ? { html: template.html } : {}),
      headers: {
        'X-CVEM-Delivery-ID': request.deliveryId,
        'X-CVEM-Event': event,
      },
    };
  }

  private errorCode(error: unknown): string {
    return typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  }
}
