import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkspaceTelegramSettingsEntity } from '../../core/entities/workspace-telegram-settings.entity';
import { WEBHOOK_EVENTS } from '../delivery/webhook-events';

export interface TelegramEventTemplateView {
  name: string;
  textTemplate: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface TelegramTemplateView {
  workspaceId: number;
  textTemplate: string | null;
  /** Per-event bodies keyed by event name. */
  events: Record<string, TelegramEventTemplateView>;
  updatedAt: string | null;
  updatedBy: string | null;
}

/**
 * Telegram's `sendMessage` rejects a body above 4096 characters. Templates are
 * validated well under that so placeholder expansion cannot push a message over
 * the limit; a rendered body that still grows past it falls back to the built-in
 * advisory rather than being cut in the middle of a MarkdownV2 entity.
 */
export const TELEGRAM_TEMPLATE_MAX = 3000;

const VARIABLE_PATTERN = /\{\{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*\}\}/g;

/** Every variable the Telegram renderer understands, in the order the UI lists them. */
export const TELEGRAM_TEMPLATE_VARIABLES = [
  'title',
  'event',
  'cveId',
  'severity',
  'cvssScore',
  'source',
  'publishedAt',
  'description',
  'cpes',
  'deliveryId',
  'attempt',
  'sentAt',
] as const;

@Injectable()
export class WorkspaceTelegramSettingsService {
  constructor(
    @InjectRepository(WorkspaceTelegramSettingsEntity)
    private readonly repo: Repository<WorkspaceTelegramSettingsEntity>,
  ) {}

  async row(workspaceId: number): Promise<WorkspaceTelegramSettingsEntity | null> {
    return this.repo.findOne({ where: { workspaceId } });
  }

  async template(workspaceId: number | null): Promise<string | null> {
    if (workspaceId === null) return null;
    const row = await this.row(workspaceId);
    return row?.textTemplate ?? null;
  }

  /** The per-event body when this event has one, otherwise the workspace body. */
  async templateForEvent(workspaceId: number | null, event: string): Promise<string | null> {
    if (workspaceId === null) return null;
    const row = await this.row(workspaceId);
    return row?.eventTemplates?.[event]?.text ?? row?.textTemplate ?? null;
  }

  /** Writes one event body; an empty value removes the override. */
  async saveEvent(
    workspaceId: number,
    event: string,
    textTemplate: string | null,
    updatedBy: string | null,
  ): Promise<TelegramTemplateView> {
    if (!WEBHOOK_EVENTS.some((entry) => entry.name === event)) {
      throw new BadRequestException('Unknown event name');
    }
    const existing = await this.repo.findOne({ where: { workspaceId } });
    const row = existing ?? this.repo.create({ workspaceId, textTemplate: null, eventTemplates: {}, updatedBy: null });
    const templates = { ...(row.eventTemplates ?? {}) };
    const text = this.clean(textTemplate);
    if (!text) delete templates[event];
    else templates[event] = { text, updatedAt: new Date().toISOString(), updatedBy };
    row.eventTemplates = templates;
    row.updatedBy = updatedBy;
    await this.repo.save(row);
    return this.view(workspaceId);
  }

  async view(workspaceId: number): Promise<TelegramTemplateView> {
    const row = await this.row(workspaceId);
    return {
      workspaceId,
      textTemplate: row?.textTemplate ?? null,
      events: Object.fromEntries(Object.entries(row?.eventTemplates ?? {}).map(([name, entry]) => [name, {
        name,
        textTemplate: entry.text,
        updatedAt: entry.updatedAt ?? null,
        updatedBy: entry.updatedBy ?? null,
      }])),
      updatedAt: row?.updatedAt ? row.updatedAt.toISOString() : null,
      updatedBy: row?.updatedBy ?? null,
    };
  }

  async save(
    workspaceId: number,
    input: { textTemplate?: string | null },
    updatedBy: string | null,
  ): Promise<TelegramTemplateView> {
    const existing = await this.repo.findOne({ where: { workspaceId } });
    const row = existing ?? this.repo.create({ workspaceId, textTemplate: null, updatedBy: null });
    if (input.textTemplate !== undefined) {
      row.textTemplate = this.clean(input.textTemplate);
    }
    row.updatedBy = updatedBy;
    await this.repo.save(row);
    return this.view(workspaceId);
  }

  /** Variables the template references, for the UI hint and for validation messages. */
  variablesIn(template: string): string[] {
    return [...new Set([...template.matchAll(VARIABLE_PATTERN)].map((match) => match[1]))];
  }

  private clean(raw: string | null): string | null {
    if (raw === null) return null;
    if (typeof raw !== 'string') throw new BadRequestException('textTemplate must be a string or null');
    const text = raw.trim();
    if (!text) return null;
    if (text.length > TELEGRAM_TEMPLATE_MAX) {
      throw new BadRequestException(`The Telegram template must be at most ${TELEGRAM_TEMPLATE_MAX} characters`);
    }
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) {
      throw new BadRequestException('The Telegram template contains control characters');
    }
    return text;
  }
}
