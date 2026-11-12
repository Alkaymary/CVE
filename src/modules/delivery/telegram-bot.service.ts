import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { TelegramBotEntity } from './telegram-bot.entity';
import { TelegramSubscriptionEntity } from './telegram-subscription.entity';
import { TelegramSecretBox } from './telegram-secret-box.service';

export interface TelegramBotInput {
  name?: string;
  botToken?: string;
  /** Omit for a platform-wide bot; set to scope it to one department. */
  workspaceId?: number | null;
}

function nameOf(value: unknown): string {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name || name.length > 200) throw new BadRequestException('bot name is required and must be at most 200 characters');
  return name;
}

function tokenOf(value: unknown): string {
  const token = typeof value === 'string' ? value.trim() : '';
  if (!/^\d+:[A-Za-z0-9_-]+$/.test(token) || token.length > 512) throw new BadRequestException('Invalid Telegram bot token format');
  return token;
}

function view(bot: TelegramBotEntity) {
  return {
    id: bot.id,
    name: bot.name,
    username: bot.username,
    active: bot.active,
    verifiedAt: bot.verifiedAt,
    lastError: bot.lastError,
    createdAt: bot.createdAt,
    updatedAt: bot.updatedAt,
  };
}

export interface TelegramChatSummary {
  id: string;
  title: string;
  type: string;
  username?: string;
  photo?: string | null;
  lastSeenAt?: string;
}

interface TelegramChat {
  id?: number;
  type?: string;
  title?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo?: { small_file_id?: string };
}

interface TelegramUpdate {
  message?: { chat?: TelegramChat; date?: number };
  edited_message?: { chat?: TelegramChat; date?: number };
  channel_post?: { chat?: TelegramChat; date?: number };
  my_chat_member?: { chat?: TelegramChat; date?: number };
  chat_member?: { chat?: TelegramChat; date?: number };
  callback_query?: { message?: { chat?: TelegramChat; date?: number } };
}

@Injectable()
export class TelegramBotService {
  constructor(
    @InjectRepository(TelegramBotEntity) private readonly repo: Repository<TelegramBotEntity>,
    @InjectRepository(TelegramSubscriptionEntity)
    private readonly subscriptions: Repository<TelegramSubscriptionEntity>,
    private readonly secrets: TelegramSecretBox,
    private readonly config: ConfigService,
  ) {}

  async create(input: TelegramBotInput) {
    const token = tokenOf(input.botToken);
    const name = nameOf(input.name);
    const encrypted = this.secrets.encrypt(token);
    const identity = await this.verifyToken(token);
    const bot = await this.repo.save(this.repo.create({
      name,
      workspaceId: input.workspaceId ?? null,
      botTokenEncrypted: encrypted,
      username: identity.username,
      active: true,
      verifiedAt: new Date(),
      lastError: null,
    }));
    return view(bot);
  }

  async list(workspaceId?: number) {
    const scope = workspaceId === undefined ? IsNull() : workspaceId;
    return (await this.repo.find({ where: { workspaceId: scope }, order: { id: 'DESC' } })).map(view);
  }

  async getToken(id: number, workspaceId?: number): Promise<string> {
    if (!Number.isSafeInteger(id) || id <= 0) throw new BadRequestException('Invalid Telegram bot ID');
    const bot = await this.repo.findOne({
      where: workspaceId === undefined ? { id } : { id, workspaceId },
    });
    if (!bot) throw new NotFoundException(`telegram bot #${id} not found`);
    if (!bot.active || !bot.verifiedAt) throw new BadRequestException('Telegram bot is disabled or unverified');
    return this.secrets.decrypt(bot.botTokenEncrypted);
  }

  /**
   * Chats that recently talked to this bot, newest first.
   *
   * The Bot API has no "list my chats": getUpdates is the only way to see them, so this
   * reflects recent updates rather than membership. An active webhook makes getUpdates
   * fail; that is reported as `unavailable` instead of an error so the form can fall
   * back to manual IDs.
   */
  async listChats(
    id: number,
    workspaceId: number | undefined,
  ): Promise<{ chats: TelegramChatSummary[]; unavailable: boolean; reason?: string }> {
    const token = await this.getToken(id, workspaceId);
    const apiBase = (this.config.get<string>('telegram.apiBase') ?? 'https://api.telegram.org').replace(/\/$/, '');
    const timeout = this.config.get<number>('telegram.timeoutMs') ?? 10_000;
    let updates: TelegramUpdate[];
    try {
      const response = await fetch(`${apiBase}/bot${token}/getUpdates?limit=100&timeout=0`, {
        redirect: 'error',
        signal: AbortSignal.timeout(timeout),
      });
      const body = await response.json() as {
        ok?: boolean;
        description?: string;
        result?: TelegramUpdate[];
      };
      if (!response.ok || body.ok !== true) {
        return {
          chats: [],
          unavailable: true,
          reason: (body.description ?? 'getUpdates failed').slice(0, 200),
        };
      }
      updates = Array.isArray(body.result) ? body.result : [];
    } catch {
      return { chats: [], unavailable: true, reason: 'Telegram is unreachable' };
    }

    const found = new Map<string, { chat: TelegramChat; date: number }>();
    for (const update of updates) {
      const source = update.message
        ?? update.edited_message
        ?? update.channel_post
        ?? update.my_chat_member
        ?? update.chat_member
        ?? update.callback_query?.message;
      const chat = source?.chat;
      if (!chat || typeof chat.id !== 'number') continue;
      const key = String(chat.id);
      const date = Number(source?.date ?? 0);
      const existing = found.get(key);
      if (!existing || date > existing.date) found.set(key, { chat, date });
    }

    const recent = [...found.entries()]
      .sort((a, b) => b[1].date - a[1].date)
      .slice(0, 20);

    const chats = await Promise.all(recent.map(async ([chatId, { chat, date }]) => {
      const title = chat.title
        || [chat.first_name, chat.last_name]
          .filter((part): part is string => Boolean(part && part.trim()))
          .join(' ')
          .trim()
        || (chat.username ? `@${chat.username}` : chatId);
      return {
        id: chatId,
        title,
        type: chat.type ?? 'unknown',
        username: chat.username,
        photo: await this.chatPhoto(token, apiBase, timeout, chat.photo?.small_file_id),
        lastSeenAt: date ? new Date(date * 1000).toISOString() : undefined,
      };
    }));
    return { chats, unavailable: false };
  }

  /**
   * Resolves the display name behind each chat ID through getChat.
   *
   * Runs with the bot's own credential, so it can only see chats the bot is a member
   * of; a private user who never started the bot is reported as not found instead of
   * failing the whole lookup. Errors never contain the token.
   */
  async resolveChats(
    id: number,
    workspaceId: number | undefined,
    chatIds: string[],
  ): Promise<Array<{ chatId: string; ok: boolean; title?: string; type?: string; username?: string; error?: string; photo?: string | null }>> {
    const token = await this.getToken(id, workspaceId);
    const apiBase = (this.config.get<string>('telegram.apiBase') ?? 'https://api.telegram.org').replace(/\/$/, '');
    const timeout = this.config.get<number>('telegram.timeoutMs') ?? 10_000;
    return Promise.all(chatIds.map(async (chatId) => {
      try {
        const response = await fetch(
          `${apiBase}/bot${token}/getChat?chat_id=${encodeURIComponent(chatId)}`,
          { redirect: 'error', signal: AbortSignal.timeout(timeout) },
        );
        const body = await response.json() as {
          ok?: boolean;
          description?: string;
          result?: {
            type?: string;
            title?: string;
            first_name?: string;
            last_name?: string;
            username?: string;
            photo?: { small_file_id?: string; big_file_id?: string };
          };
        };
        if (!response.ok || body.ok !== true) {
          return { chatId, ok: false, error: (body.description ?? 'not found').slice(0, 200) };
        }
        const result = body.result ?? {};
        const title = [result.title, result.first_name, result.last_name]
          .filter((part): part is string => Boolean(part && part.trim()))
          .join(' ')
          .trim() || (result.username ? `@${result.username}` : '');
        const photo = await this.chatPhoto(token, apiBase, timeout, result.photo?.small_file_id);
        return { chatId, ok: true, title: title || chatId, type: result.type, username: result.username, photo };
      } catch {
        return { chatId, ok: false, error: 'lookup failed' };
      }
    }));
  }

  /**
   * Fetches a chat photo as a data URL for the operator's lookup preview.
   *
   * Two extra calls (getFile + the file itself) per chat, capped so one oversized
   * avatar cannot bloat the response or hold the request open. Any failure is a
   * missing picture, never a failed lookup.
   */
  private async chatPhoto(
    token: string,
    apiBase: string,
    timeout: number,
    fileId?: string,
  ): Promise<string | null> {
    if (!fileId) return null;
    try {
      const info = await fetch(
        `${apiBase}/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`,
        { redirect: 'error', signal: AbortSignal.timeout(timeout) },
      );
      const infoBody = await info.json() as { ok?: boolean; result?: { file_path?: string } };
      const path = infoBody.result?.file_path;
      if (!info.ok || infoBody.ok !== true || typeof path !== 'string') return null;

      const file = await fetch(`${apiBase}/file/bot${token}/${path}`, {
        redirect: 'error',
        signal: AbortSignal.timeout(timeout),
      });
      if (!file.ok) return null;
      const declared = Number(file.headers.get('content-length') ?? 0);
      if (declared > 262_144) return null;
      const bytes = Buffer.from(await file.arrayBuffer());
      if (bytes.length > 262_144) return null;
      const mime = path.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      return `data:${mime};base64,${bytes.toString('base64')}`;
    } catch {
      return null;
    }
  }

  async verify(id: number, workspaceId?: number) {
    const bot = await this.repo.findOne({
      where: workspaceId === undefined ? { id } : { id, workspaceId },
    });
    if (!bot) throw new NotFoundException(`telegram bot #${id} not found`);
    try {
      const identity = await this.verifyToken(this.secrets.decrypt(bot.botTokenEncrypted));
      bot.username = identity.username;
      bot.verifiedAt = new Date();
      bot.lastError = null;
      return view(await this.repo.save(bot));
    } catch (error) {
      bot.lastError = error instanceof Error ? error.message.slice(0, 500) : 'Telegram bot verification failed';
      await this.repo.save(bot);
      throw error;
    }
  }

  /**
   * Removes a bot, but never leaves a subscription pointing at a missing token.
   * The operator deletes or moves the subscriptions first, which is one extra step
   * and the only way to know they meant to break those channels.
   */
  async remove(id: number, workspaceId?: number): Promise<{ deleted: boolean }> {
    const bot = await this.repo.findOne({
      where: workspaceId === undefined ? { id } : { id, workspaceId },
    });
    if (!bot) throw new NotFoundException(`telegram bot #${id} not found`);
    const used = await this.subscriptions.count({ where: { botId: id } });
    if (used > 0) {
      throw new BadRequestException(
        `${used} subscription${used === 1 ? '' : 's'} still use this bot; move or delete them first`,
      );
    }
    await this.repo.delete({ id });
    return { deleted: true };
  }

  private async verifyToken(token: string): Promise<{ username: string | null }> {
    const apiBase = this.config.get<string>('telegram.apiBase') ?? 'https://api.telegram.org';
    try {
      const response = await fetch(`${apiBase.replace(/\/$/, '')}/bot${token}/getMe`, { redirect: 'error', signal: AbortSignal.timeout(this.config.get<number>('telegram.timeoutMs') ?? 10_000) });
      const body = await response.json() as { ok?: boolean; result?: { is_bot?: boolean; username?: string } };
      if (!response.ok || body.ok !== true || body.result?.is_bot !== true) throw new Error('verification failed');
      return { username: body.result.username ? `@${body.result.username}` : null };
    } catch {
      throw new BadRequestException('Unable to verify Telegram bot; check the token and connection');
    }
  }
}
