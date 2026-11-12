import { ConfigService } from '@nestjs/config';
import { Inject, Injectable, Optional } from '@nestjs/common';
import {
  VULNERABILITY_CREATED,
  VULNERABILITY_UPDATED,
} from '../../core/events/resource-events';
import { INTEGRATION_TEST } from './delivery-destination';
import type {
  DeliveryDestination,
  DeliveryRequest,
  DeliveryResult,
} from './delivery-destination';
import { WorkspaceTelegramSettingsService } from '../workspace-settings/workspace-telegram-settings.service';

export const TELEGRAM_TRANSPORT = Symbol('TELEGRAM_TRANSPORT');

interface TelegramApiBody {
  ok?: boolean;
  description?: unknown;
  parameters?: { retry_after?: unknown };
}

/** What the transport layer returns for one Bot API call. */
export interface TelegramApiResponse {
  status: number;
  /** Parsed body when the server sent JSON; null otherwise. */
  data: TelegramApiBody | null;
}

export interface TelegramApiCall {
  path: string;
  body: Record<string, unknown>;
  timeoutMs: number;
  /** Bot API base URL, e.g. `https://api.telegram.org` (no trailing slash). */
  apiBase: string;
}

/**
 * The HTTP boundary of the transport, injected rather than owned so tests can pin
 * responses without a network. The default implementation calls the Bot API directly.
 */
export interface TelegramTransport {
  request(call: TelegramApiCall & { token: string }): Promise<TelegramApiResponse>;
}

const TELEGRAM_TEXT_LIMIT = 4096;
/**
 * Headroom under the 4096-character sendMessage limit: the payload is cut so the whole
 * text stays within the bound even after envelope fields grow with future schema versions.
 */
const HEADROOM = 96;

/**
 * One character of raw text can expand to two while Markdown escaping, so the
 * description is cut against an escaped-length budget, not a raw-character one.
 */
const MIN_DESCRIPTION_ALLOWANCE = 32;

/** MarkdownV2 escapes every reserved literal character outside code spans. */
function escapeMarkdownV2(text: string): string {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, (character) => `\\${character}`);
}

/** Inside code spans only the backslash and the backtick need escaping. */
function escapeMarkdownCode(text: string): string {
  return text.replace(/[`\\]/g, (character) => `\\${character}`);
}

function defaultTransport(): TelegramTransport {
  return {
    async request({ path, token, apiBase, body, timeoutMs }) {
      const response = await fetch(`${apiBase}/bot${token}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
      let data: TelegramApiBody | null = null;
      try {
        data = await response.json() as TelegramApiBody;
      } catch {
        data = null;
      }
      return { status: response.status, data };
    },
  };
}

/** Sends integration events to Telegram chats through the Bot API. */
@Injectable()
export class TelegramDestination implements DeliveryDestination {
  readonly kind = 'telegram';
  private transport?: TelegramTransport;

  constructor(
    private readonly config: ConfigService,
    @Optional() @Inject(TELEGRAM_TRANSPORT) transport?: TelegramTransport,
    @Optional() private readonly templates?: WorkspaceTelegramSettingsService,
  ) {
    this.transport = transport;
  }

  async deliver(request: DeliveryRequest): Promise<DeliveryResult> {
    const token = request.secret || this.config.get<string>('telegram.botToken') || '';
    if (!token) {
      return {
        ok: false,
        status: null,
        detail: 'Telegram is not configured; set TELEGRAM_BOT_TOKEN',
        permanent: true,
      };
    }

    const chatIds = [...new Set((request.chatIds ?? []).map((id) => id.trim()).filter(Boolean))];
    if (chatIds.length === 0) {
      return { ok: false, status: null, detail: 'telegram subscription has no chat IDs', permanent: true };
    }

    const text = this.messageFor(request, await this.templateFor(request.workspaceId, request.event));
    if (text === null) {
      return { ok: false, status: null, detail: 'invalid telegram event payload', permanent: true };
    }

    const timeoutMs = this.config.get<number>('telegram.timeoutMs') ?? 10_000;
    const apiBase = this.config.get<string>('telegram.apiBase') ?? 'https://api.telegram.org';
    let delivered = 0;
    let lastFailure: DeliveryResult | null = null;
    for (const chatId of chatIds) {
      const result = await this.send(this.getTransport(), {
        path: 'sendMessage',
        token,
        apiBase,
        body: {
          chat_id: chatId,
          text: text.text,
          disable_web_page_preview: true,
          ...(text.parseMode ? { parse_mode: text.parseMode } : {}),
        },
        timeoutMs,
      });
      if (result.ok) {
        delivered += 1;
        continue;
      }
      // An unchanged chat ID cannot start failing without a config change, so a
      // permanently rejected chat is recorded and reported, but never retried alone.
      lastFailure = result;
    }
    if (delivered > 0) {
      return { ok: true, status: lastFailure?.status ?? null, detail: lastFailure ? `delivered to ${delivered}/${chatIds.length} chat(s)` : null };
    }
    return lastFailure ?? { ok: false, status: null, detail: 'telegram delivery failed', permanent: true };
  }

  async send(transport: TelegramTransport, call: TelegramApiCall & { token: string }): Promise<DeliveryResult> {
    try {
      const response = await transport.request(call);
      if (response.status >= 200 && response.status < 300) {
        return { ok: true, status: response.status };
      }
      return this.failureFor(response);
    } catch (error) {
      return {
        ok: false,
        status: null,
        detail: `telegram transport error: ${error instanceof Error ? error.message : String(error)}`.slice(0, 500),
      };
    }
  }

  private failureFor(response: TelegramApiResponse): DeliveryResult {
    const description =
      typeof response.data?.description === 'string' ? response.data.description : '';
    if (response.status === 429) {
      const retryAfter = Number(response.data?.parameters?.retry_after);
      return {
        ok: false,
        status: response.status,
        // The outbox clamps any receiver hint to its own max backoff, so a hostile hint
        // cannot park a message forever.
        retryAfterMs: Number.isFinite(retryAfter) && retryAfter >= 0 ? Math.round(retryAfter * 1000) : null,
        detail: `telegram rate limited: ${description || 'retry later'}`.slice(0, 500),
      };
    }
    // 400: malformed request or a chat ID that cannot be sent to. 403: bot blocked,
    // kicked, or the chat no longer exists. Moving either is a config change, so
    // retrying absorbs the retry budget of every healthy chat behind the same message.
    const permanent = response.status === 400 || response.status === 403;
    return {
      ok: false,
      status: response.status,
      detail: description || `telegram HTTP ${response.status}`,
      permanent,
    };
  }

  private getTransport(): TelegramTransport {
    if (this.transport) {
      return this.transport;
    }
    this.transport = defaultTransport();
    return this.transport;
  }

  /**
   * The department's own template, when one is stored. A database hiccup must not
   * block delivery, so a failed lookup simply falls back to the built-in rendering.
   */
  private async templateFor(workspaceId: number | null | undefined, event: string): Promise<string | null> {
    if (!this.templates || workspaceId === null || workspaceId === undefined) return null;
    try {
      return await this.templates.templateForEvent(workspaceId, event);
    } catch {
      return null;
    }
  }

  /** A rendered message plus the parse mode to request from the Bot API, when any. */
  private messageFor(
    request: DeliveryRequest,
    template: string | null = null,
  ): { text: string; parseMode: 'MarkdownV2' | null } | null {
    let envelope: { event?: unknown; sentAt?: unknown; data?: unknown };
    try {
      envelope = JSON.parse(request.body) as typeof envelope;
    } catch {
      return null;
    }
    const event = typeof envelope.event === 'string' ? envelope.event : request.event;
    if (template) {
      const templated = this.templatedMessage(envelope, event, request, template);
      if (templated !== null) {
        return { text: templated, parseMode: 'MarkdownV2' };
      }
    }
    const structured = this.vulnerabilityMessage(envelope, request);
    if (structured !== null) {
      return { text: structured, parseMode: 'MarkdownV2' };
    }
    const custom = this.customMessage(envelope, event, request);
    if (custom !== null) {
      return { text: custom, parseMode: 'MarkdownV2' };
    }
    const generic = this.genericMessage(envelope, event, request);
    return generic === null ? null : { text: generic, parseMode: null };
  }

  /**
   * Applies the department's template to a vulnerability advisory. Literal text is
   * the operator's MarkdownV2 and is kept as written; every inserted value is
   * escaped, so a description with `(`, `*` or a dot cannot break the entity
   * parsing. An unknown placeholder is escaped rather than dropped, and a body that
   * still cannot fit the Bot API budget falls back to the built-in advisory.
   */
  private templatedMessage(
    envelope: { event?: unknown; sentAt?: unknown; data?: unknown },
    event: string,
    request: DeliveryRequest,
    template: string,
  ): string | null {
    if (event !== VULNERABILITY_CREATED && event !== VULNERABILITY_UPDATED) return null;
    const data = envelope.data;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const payload = data as Record<string, unknown>;
    if (typeof payload.cveId !== 'string' || payload.cveId.length === 0) return null;

    const text = (key: string): string => (typeof payload[key] === 'string' ? (payload[key] as string).trim() : '');
    const description = text('description');
    const cpes = (Array.isArray(payload.cpes) ? payload.cpes : [])
      .filter((entry): entry is string => typeof entry === 'string');
    const values: Record<string, string> = {
      title: event === VULNERABILITY_CREATED ? 'NEW VULNERABILITY ADVISORY' : 'UPDATED VULNERABILITY ADVISORY',
      event,
      cveId: text('cveId'),
      severity: text('severity') || 'unknown',
      cvssScore: typeof payload.cvssScore === 'number' && Number.isFinite(payload.cvssScore)
        ? String(payload.cvssScore)
        : '',
      source: text('source'),
      publishedAt: text('publishedAt') || text('published'),
      // The budget is checked after escaping, so a long description is cut first.
      description: description.length > 1500 ? `${description.slice(0, 1500)}\n… truncated` : description,
      cpes: cpes.join('\n'),
      deliveryId: request.deliveryId,
      attempt: String(request.attempt ?? 0),
      sentAt: typeof envelope.sentAt === 'string' ? envelope.sentAt : new Date().toISOString(),
    };

    const rendered = template.replace(/\{\{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*\}\}/g, (match, key: string) => {
      const value = values[key];
      return escapeMarkdownV2(value === undefined ? match : value);
    }).trim();
    if (!rendered) return null;
    if (rendered.length > TELEGRAM_TEXT_LIMIT - HEADROOM) return null;
    return rendered;
  }

  private customMessage(
    envelope: { event?: unknown; sentAt?: unknown; data?: unknown },
    event: string,
    request: DeliveryRequest,
  ): string | null {
    if (event !== INTEGRATION_TEST || !envelope.data || typeof envelope.data !== 'object' || Array.isArray(envelope.data)) {
      return null;
    }
    const rawTemplate = (envelope.data as Record<string, unknown>).template;
    if (typeof rawTemplate !== 'string' || rawTemplate.length === 0) {
      return null;
    }
    const values: Record<string, string> = {
      title: 'NEW VULNERABILITY ADVISORY',
      cveId: 'CVE-2025-0001',
      severity: 'high',
      cvssScore: '8.8',
      source: 'CVEM test',
      description: 'This is a preview of the Telegram message template.',
      cpes: 'cpe:2.3:a:example:product:1.0:*:*:*:*:*:*:*',
      event,
      deliveryId: request.deliveryId,
      sentAt: typeof envelope.sentAt === 'string' ? envelope.sentAt : new Date().toISOString(),
      data: JSON.stringify({ test: true }, null, 2),
    };
    return rawTemplate.replace(/\{\{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*\}\}/g, (match, key: string) => {
      const value = values[key];
      return value === undefined ? match : escapeMarkdownV2(value);
    });
  }

  /**
   * Vulnerability advisories render as a document-style MarkdownV2 message
   * (CVE identifier, description, affected products). Anything the payload
   * does not clearly carry falls back to the generic rendering.
   */
  private vulnerabilityMessage(
    envelope: { event?: unknown; data?: unknown },
    request: DeliveryRequest,
  ): string | null {
    const event = typeof envelope.event === 'string' ? envelope.event : request.event;
    if (event !== VULNERABILITY_CREATED && event !== VULNERABILITY_UPDATED) {
      return null;
    }
    const data = envelope.data;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return null;
    }
    const payload = data as Record<string, unknown>;
    if (typeof payload.cveId !== 'string' || payload.cveId.length === 0) {
      return null;
    }

    const title = event === VULNERABILITY_CREATED
      ? 'NEW VULNERABILITY ADVISORY'
      : 'UPDATED VULNERABILITY ADVISORY';
    const metaParts = [
      `Severity: ${escapeMarkdownV2(typeof payload.severity === 'string' && payload.severity.length > 0 ? payload.severity : 'unknown')}`,
    ];
    if (typeof payload.cvssScore === 'number' && Number.isFinite(payload.cvssScore)) {
      metaParts.push(`CVSS: ${escapeMarkdownV2(String(payload.cvssScore))}`);
    }
    if (typeof payload.source === 'string' && payload.source.length > 0) {
      metaParts.push(`Source: ${escapeMarkdownV2(payload.source)}`);
    }

    const head = [
      `*${title}*`,
      '',
      `*${escapeMarkdownV2(payload.cveId)}*`,
      // The separator itself contains a reserved character, so it must be escaped too.
      metaParts.join(' \\| '),
    ].join('\n');

    const cpeLines = (Array.isArray(payload.cpes) ? payload.cpes : [])
      .filter((entry): entry is string => typeof entry === 'string')
      .map((entry) => `\`${escapeMarkdownCode(entry)}\``);
    const cpeBlock = cpeLines.length > 0
      ? ['*Affected products \\(CPE\\)*', ...cpeLines].join('\n')
      : null;

    const footer = `_Delivery ID: ${escapeMarkdownV2(request.deliveryId)} \\| attempt ${request.attempt}_`;

    // Budget everything but the description, then hand the remainder to it.
    const budget = TELEGRAM_TEXT_LIMIT - HEADROOM;
    const fixed = [head, cpeBlock, footer].filter(Boolean).join('\n\n');
    const reserved = fixed.length + '*Description*\n\n'.length + MIN_DESCRIPTION_ALLOWANCE;
    const allowance = Math.max(budget - reserved, 0);

    let description = '';
    const raw = typeof payload.description === 'string' ? payload.description.trim() : '';
    if (raw.length > 0 && allowance > 0) {
      // Escape expands reserved characters one-to-two, so cut against the escaped
      // length and re-cut until the rendered section fits.
      let cut = Math.min(raw.length, allowance);
      for (;;) {
        const sliced = raw.length > cut ? `${raw.slice(0, cut)}\n… truncated` : raw;
        const escaped = escapeMarkdownV2(sliced);
        if (escaped.length <= allowance || cut <= 0) {
          description = escaped;
          break;
        }
        cut -= 64;
      }
    }

    const blocks = [head];
    if (description) {
      blocks.push(`*Description*\n${description}`);
    }
    if (cpeBlock) {
      blocks.push(cpeBlock);
    }
    blocks.push(footer);
    return blocks.join('\n\n');
  }

  private genericMessage(
    envelope: { event?: unknown; sentAt?: unknown; data?: unknown },
    event: string,
    request: DeliveryRequest,
  ): string | null {
    const test = event === INTEGRATION_TEST;
    const payload = JSON.stringify(envelope.data ?? {}, null, 2);
    const header = [
      test ? 'This is a CVEM integration test message.' : 'CVEM received an integration event.',
      '',
      `Event: ${event}`,
      `Delivery ID: ${request.deliveryId}`,
      `Attempt: ${request.attempt}`,
      `Sent at: ${typeof envelope.sentAt === 'string' ? envelope.sentAt : new Date().toISOString()}`,
      '',
      'Event payload:',
    ].join('\n');
    // Cut the payload so header + payload + separator + ellipsis stay under the limit.
    const budget = TELEGRAM_TEXT_LIMIT - header.length - HEADROOM;
    if (budget < 0) {
      return null;
    }
    const body = payload.length > budget ? `${payload.slice(0, Math.max(budget, 0))}\n… truncated` : payload;
    return `${header}\n${body}`;
  }
}
