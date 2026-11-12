import { BadRequestException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { INTEGRATION_TEST } from './delivery-destination';
import { DeliveryChannel } from './delivery-outbox.entity';
import { EmailSubscriptionEntity } from './email-subscription.entity';
import { OutboxService } from './outbox.service';
import { normalizeSubscriptionEvents } from './webhook-events';
import { normalizeSeverities } from './severity-filter';
import { EmailServerService } from './email-server.service';
import { WorkspaceSmtpSettingsService } from '../workspace-settings/workspace-smtp-settings.service';

export interface EmailSubscriptionInput {
  name?: string;
  recipients?: string[];
  events?: string[];
  /** Advisory severities to accept; empty means every severity. */
  severities?: string[];
  /** Named SMTP server; null uses the department default relay. */
  serverId?: number | null;
  /** Omit for a platform-wide channel; set to scope it to one department. */
  workspaceId?: number | null;
}

export function normalizeEmailRecipients(input: unknown): string[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new BadRequestException('at least one recipient is required');
  }
  if (input.length > 20) {
    throw new BadRequestException('a subscription cannot have more than 20 recipients');
  }
  const recipients: string[] = [];
  const seen = new Set<string>();
  for (const value of input) {
    const email = typeof value === 'string' ? value.trim() : '';
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException(`invalid email recipient: ${email || '<empty>'}`);
    }
    const key = email.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      recipients.push(email);
    }
  }
  return recipients;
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

@Injectable()
export class EmailService {
  constructor(
    @InjectRepository(EmailSubscriptionEntity)
    private readonly repo: Repository<EmailSubscriptionEntity>,
    private readonly outbox: OutboxService,
    private readonly config: ConfigService,
    @Optional() private readonly smtp?: WorkspaceSmtpSettingsService,
    @Optional() private readonly servers?: EmailServerService,
  ) {}

  async status(workspaceId?: number) {
    if (workspaceId !== undefined && this.smtp) {
      const view = await this.smtp.view(workspaceId);
      return {
        configured: view.configured,
        host: view.host,
        port: view.port,
        secure: view.secure,
        from: view.fromAddress,
        authenticated: Boolean(view.username) || view.hasPassword,
        source: view.source,
      };
    }
    const host = this.config.get<string>('email.host') ?? '';
    const from = this.config.get<string>('email.from') ?? '';
    return {
      configured: Boolean(host && from),
      host: host || null,
      port: this.config.get<number>('email.port') ?? 587,
      secure: this.config.get<boolean>('email.secure') ?? false,
      from: from || null,
      authenticated: Boolean(this.config.get<string>('email.user')),
      source: host && from ? 'platform' : 'none',
    };
  }

  async create(input: EmailSubscriptionInput) {
    const serverId = input.serverId ?? null;
    if (serverId !== null) {
      if (!this.servers || input.workspaceId == null) {
        throw new BadRequestException('a named SMTP server belongs to one department');
      }
      await this.servers.assertUsable(serverId, input.workspaceId);
    }
    const saved = await this.repo.save(this.repo.create({
      name: normalizeName(input.name),
      recipients: normalizeEmailRecipients(input.recipients),
      events: normalizeSubscriptionEvents(input.events),
      severities: normalizeSeverities(input.severities),
      serverId,
      workspaceId: input.workspaceId ?? null,
      active: true,
      consecutiveFailures: 0,
      disabledAt: null,
      disabledReason: null,
    }));
    return saved;
  }

  list(workspaceId?: number): Promise<EmailSubscriptionEntity[]> {
    const scope = workspaceId === undefined ? IsNull() : workspaceId;
    return this.repo.find({ where: { workspaceId: scope }, order: { id: 'DESC' } });
  }

  get(id: number, workspaceId?: number): Promise<EmailSubscriptionEntity> {
    return this.mustFind(id, workspaceId);
  }

  async update(
    id: number,
    input: EmailSubscriptionInput,
    workspaceId?: number,
  ): Promise<EmailSubscriptionEntity> {
    const row = await this.mustFind(id, workspaceId);
    if (input.name !== undefined) row.name = normalizeName(input.name);
    if (input.recipients !== undefined) row.recipients = normalizeEmailRecipients(input.recipients);
    if (input.events !== undefined) row.events = normalizeSubscriptionEvents(input.events);
    if (input.severities !== undefined) row.severities = normalizeSeverities(input.severities);
    if (input.serverId !== undefined) {
      if (input.serverId === null) {
        row.serverId = null;
      } else {
        if (!this.servers || row.workspaceId == null) {
          throw new BadRequestException('a named SMTP server belongs to one department');
        }
        await this.servers.assertUsable(Number(input.serverId), row.workspaceId);
        row.serverId = Number(input.serverId);
      }
    }
    return this.repo.save(row);
  }

  async setActive(
    id: number,
    active: boolean,
    workspaceId?: number,
  ): Promise<EmailSubscriptionEntity> {
    const row = await this.mustFind(id, workspaceId);
    if (!active) {
      await this.outbox.disable(id, 'operator disabled', DeliveryChannel.Email);
      return this.mustFind(id, workspaceId);
    }
    row.active = true;
    row.consecutiveFailures = 0;
    row.disabledAt = null;
    row.disabledReason = null;
    return this.repo.save(row);
  }

  async remove(id: number, workspaceId?: number): Promise<{ deleted: boolean }> {
    await this.mustFind(id, workspaceId);
    await this.outbox.disable(id, 'subscription deleted', DeliveryChannel.Email);
    await this.repo.delete({ id });
    return { deleted: true };
  }

  async test(id: number, workspaceId?: number): Promise<{ queued: boolean; deliveryId: string }> {
    const row = await this.mustFind(id, workspaceId);
    if (!row.active) {
      throw new BadRequestException('enable the subscription before sending a test');
    }
    const deliveryId = await this.outbox.enqueueTarget(
      DeliveryChannel.Email,
      id,
      INTEGRATION_TEST,
      { test: true, requestedAt: new Date().toISOString() },
    );
    return { queued: true, deliveryId };
  }

  private async mustFind(id: number, workspaceId?: number): Promise<EmailSubscriptionEntity> {
    const row = await this.repo.findOne({
      where: workspaceId === undefined ? { id } : { id, workspaceId },
    });
    if (!row) {
      throw new NotFoundException(`email subscription #${id} not found`);
    }
    return row;
  }
}
