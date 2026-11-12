import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { INTEGRATION_TEST } from './delivery-destination';
import { DeliveryChannel } from './delivery-outbox.entity';
import { TelegramSubscriptionEntity } from './telegram-subscription.entity';
import { OutboxService } from './outbox.service';
import { normalizeSubscriptionEvents } from './webhook-events';
import { normalizeSeverities } from './severity-filter';
import { TelegramSecretBox } from './telegram-secret-box.service';
import { TelegramBotService } from './telegram-bot.service';
import { XEANDER_TELEGRAM_TEST_MARKDOWN } from './xeander-integration-templates';

export interface TelegramSubscriptionInput {
  name?: string;
  botId?: number;
  botToken?: string;
  chatIds?: string[];
  events?: string[];
  /** Advisory severities to accept; empty means every severity. */
  severities?: string[];
  assetIds?: number[];
  assetScope?: { kind: 'asset' | 'service' | 'container' | 'task'; id: number }[];
  /** Display names resolved through getChat, keyed by chat ID. */
  chatTitles?: Record<string, string>;
  /** Omit for a platform-wide channel; set to scope it to one department. */
  workspaceId?: number | null;
}

/**
 * Telegram chat IDs are integers; negative values address groups and supergroups, and
 * `-100…` addresses channels. The check is deliberately tight: anything the Bot API
 * would reject is refused here, where the operator can fix it without a failed
 * delivery in the log.
 */
const CHAT_ID_PATTERN = /^-?\d{1,20}$/;

export function normalizeTelegramChatIds(input: unknown): string[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new BadRequestException('at least one chat ID is required');
  }
  if (input.length > 20) {
    throw new BadRequestException('a subscription cannot have more than 20 chat IDs');
  }
  const chatIds: string[] = [];
  const seen = new Set<string>();
  for (const value of input) {
    const chatId = typeof value === 'string' ? value.trim() : '';
    if (chatId.length > 20 || !CHAT_ID_PATTERN.test(chatId)) {
      throw new BadRequestException(`invalid telegram chat ID: ${chatId || '<empty>'}`);
    }
    if (!seen.has(chatId)) {
      seen.add(chatId);
      chatIds.push(chatId);
    }
  }
  return chatIds;
}

export function normalizeTelegramAssetIds(input: unknown): number[] {
  if (input === undefined || input === null) return [];
  if (!Array.isArray(input) || input.length > 200) throw new BadRequestException('select up to 200 assets');
  const ids = new Set<number>();
  for (const value of input) {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0) throw new BadRequestException('invalid asset selection');
    ids.add(id);
  }
  return [...ids];
}

export function normalizeTelegramAssetScope(input: unknown): { kind: 'asset' | 'service' | 'container' | 'task'; id: number }[] {
  if (input === undefined || input === null) return [];
  if (!Array.isArray(input) || input.length > 200) throw new BadRequestException('select up to 200 resource nodes');
  const nodes = new Map<string, { kind: 'asset' | 'service' | 'container' | 'task'; id: number }>();
  for (const value of input) {
    if (!value || typeof value !== 'object') throw new BadRequestException('invalid resource selection');
    const node = value as { kind?: unknown; id?: unknown };
    const kind = node.kind;
    const id = Number(node.id);
    if (!['asset', 'service', 'container', 'task'].includes(String(kind)) || !Number.isSafeInteger(id) || id <= 0) {
      throw new BadRequestException('invalid resource selection');
    }
    nodes.set(`${kind}:${id}`, { kind: kind as 'asset' | 'service' | 'container' | 'task', id });
  }
  return [...nodes.values()];
}

function normalizeName(value: unknown): string {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name) {
    throw new BadRequestException('name is required');
  }
  if (name.length > 200) {
    throw new BadRequestException('name cannot exceed 200 characters');
  }
  return name;
}

/**
 * Display names resolved through getChat, keyed by chat ID.
 *
 * Only IDs that are actually in the subscription are kept, and only short strings:
 * this is a label, never a reason to grow the row or to trust client input.
 */
export function normalizeChatTitles(
  input: unknown,
  chatIds: string[],
): Record<string, string> {
  if (input === undefined || input === null) return {};
  if (typeof input !== 'object' || Array.isArray(input)) {
    throw new BadRequestException('invalid chat titles');
  }
  const allowed = new Set(chatIds);
  const titles: Record<string, string> = {};
  for (const [chatId, value] of Object.entries(input as Record<string, unknown>)) {
    if (!allowed.has(chatId)) continue;
    const title = typeof value === 'string' ? value.trim() : '';
    if (!title) continue;
    titles[chatId] = title.slice(0, 200);
  }
  return titles;
}

function normalizeBotToken(value: unknown): string {  const token = typeof value === 'string' ? value.trim() : '';
  if (!token || token.length > 512) throw new BadRequestException('a Telegram bot token is required and must be at most 512 characters');
  return token;
}

function toView(row: TelegramSubscriptionEntity) {
  const { botTokenEncrypted, ...view } = row;
  return { ...view, hasBotToken: Boolean(botTokenEncrypted) };
}

@Injectable()
export class TelegramService {
  constructor(
    @InjectRepository(TelegramSubscriptionEntity)
    private readonly repo: Repository<TelegramSubscriptionEntity>,
    private readonly outbox: OutboxService,
    private readonly config: ConfigService,
    private readonly secrets: TelegramSecretBox,
    private readonly bots: TelegramBotService,
  ) {}

  async status() {
    const token = this.config.get<string>('telegram.botToken') ?? '';
    return {
      configured: Boolean(token) || (await this.bots.list()).some((bot) => bot.active && bot.verifiedAt) || (await this.repo.createQueryBuilder('telegram').where('telegram.bot_token_encrypted IS NOT NULL').getCount()) > 0,
      apiBase: this.config.get<string>('telegram.apiBase') ?? 'https://api.telegram.org',
      timeoutMs: this.config.get<number>('telegram.timeoutMs') ?? 10_000,
    };
  }

  async create(input: TelegramSubscriptionInput) {
    const botId = input.botId === undefined ? null : Number(input.botId);
    if (botId !== null) await this.bots.getToken(botId, input.workspaceId ?? undefined);
    const chatIds = normalizeTelegramChatIds(input.chatIds);
    const saved = await this.repo.save(this.repo.create({
      name: normalizeName(input.name),
      botId,
      botTokenEncrypted: botId === null ? this.secrets.encrypt(normalizeBotToken(input.botToken)) : null,
      chatIds,
      chatTitles: normalizeChatTitles(input.chatTitles, chatIds),
      events: normalizeSubscriptionEvents(input.events),
      severities: normalizeSeverities(input.severities),
      assetIds: normalizeTelegramAssetIds(input.assetIds),
      assetScope: normalizeTelegramAssetScope(input.assetScope),
      workspaceId: input.workspaceId ?? null,
      active: true,
      consecutiveFailures: 0,
      disabledAt: null,
      disabledReason: null,
    }));
    return toView(saved);
  }

  async list(workspaceId?: number) {
    const scope = workspaceId === undefined ? IsNull() : workspaceId;
    return (await this.repo.find({ where: { workspaceId: scope }, order: { id: 'DESC' } })).map(toView);
  }

  async get(id: number, workspaceId?: number) {
    return toView(await this.mustFind(id, workspaceId));
  }

  async update(id: number, input: TelegramSubscriptionInput, workspaceId?: number) {
    const row = await this.mustFind(id, workspaceId);
    if (input.name !== undefined) row.name = normalizeName(input.name);
    if (input.botId !== undefined) {
      const botId = Number(input.botId);
      await this.bots.getToken(botId, row.workspaceId ?? undefined);
      row.botId = botId;
      row.botTokenEncrypted = null;
    } else if (input.botToken !== undefined) {
      row.botId = null;
      row.botTokenEncrypted = this.secrets.encrypt(normalizeBotToken(input.botToken));
    }
    if (input.chatIds !== undefined) {
      row.chatIds = normalizeTelegramChatIds(input.chatIds);
      row.chatTitles = normalizeChatTitles(input.chatTitles ?? row.chatTitles, row.chatIds);
    } else if (input.chatTitles !== undefined) {
      row.chatTitles = normalizeChatTitles(input.chatTitles, row.chatIds);
    }
    if (input.events !== undefined) row.events = normalizeSubscriptionEvents(input.events);
    if (input.severities !== undefined) row.severities = normalizeSeverities(input.severities);
    if (input.assetIds !== undefined) row.assetIds = normalizeTelegramAssetIds(input.assetIds);
    if (input.assetScope !== undefined) row.assetScope = normalizeTelegramAssetScope(input.assetScope);
    return toView(await this.repo.save(row));
  }

  async setActive(id: number, active: boolean, workspaceId?: number) {
    const row = await this.mustFind(id, workspaceId);
    if (!active) {
      await this.outbox.disable(id, 'operator disabled', DeliveryChannel.Telegram);
      return toView(await this.mustFind(id, workspaceId));
    }
    row.active = true;
    row.consecutiveFailures = 0;
    row.disabledAt = null;
    row.disabledReason = null;
    return toView(await this.repo.save(row));
  }

  async remove(id: number, workspaceId?: number): Promise<{ deleted: boolean }> {
    await this.mustFind(id, workspaceId);
    await this.outbox.disable(id, 'subscription deleted', DeliveryChannel.Telegram);
    await this.repo.delete({ id });
    return { deleted: true };
  }

  async test(id: number, template?: unknown, workspaceId?: number): Promise<{ queued: boolean; deliveryId: string }> {
    const row = await this.mustFind(id, workspaceId);
    if (!row.active) {
      throw new BadRequestException('enable the subscription before sending a test');
    }
    const normalizedTemplate = template === undefined
      ? XEANDER_TELEGRAM_TEST_MARKDOWN
      : typeof template === 'string' ? template.trim() : '';
    if (!normalizedTemplate || normalizedTemplate.length > 4096) {
      throw new BadRequestException('telegram test template must contain 1 to 4096 characters');
    }
    const deliveryId = await this.outbox.enqueueTarget(
      DeliveryChannel.Telegram,
      id,
      INTEGRATION_TEST,
      { test: true, template: normalizedTemplate, note: 'Xeander Test integrations', requestedAt: new Date().toISOString() },
    );
    return { queued: true, deliveryId };
  }

  private async mustFind(id: number, workspaceId?: number): Promise<TelegramSubscriptionEntity> {
    const row = await this.repo.findOne({
      where: workspaceId === undefined ? { id } : { id, workspaceId },
    });
    if (!row) {
      throw new NotFoundException(`telegram subscription #${id} not found`);
    }
    return row;
  }
}
