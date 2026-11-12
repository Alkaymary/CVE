import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createTransport } from 'nodemailer';
import { Repository } from 'typeorm';
import { openSecret, parseEncryptionKey, sealSecret } from '../../core/crypto/aes-gcm';
import { WorkspaceSmtpServerEntity } from '../../core/entities/workspace-smtp-server.entity';
import { EntitlementsService } from '../billing/entitlements.service';

export interface EmailServerView {
  id: number;
  workspaceId: number;
  name: string;
  host: string;
  port: number;
  secure: boolean;
  username: string | null;
  hasPassword: boolean;
  fromAddress: string;
  active: boolean;
  verifiedAt: string | null;
  lastError: string | null;
  updatedAt: string;
}

export interface EmailServerInput {
  name?: string;
  host?: string;
  port?: number;
  secure?: boolean;
  username?: string | null;
  /** `null` clears the stored password; a string replaces it; undefined keeps it. */
  password?: string | null;
  fromAddress?: string;
  active?: boolean;
}

export interface ResolvedEmailServer {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  version: string;
}

const FROM_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Named SMTP relays beyond the department default (ADR-0017).
 *
 * A subscription references one of these by id; the destination then sends through that
 * exact relay instead of the department default. Nothing here is inherited silently: a
 * disabled or deleted server fails the message rather than switching relays behind the
 * operator's back.
 */
@Injectable()
export class EmailServerService {
  private readonly encryptionKey: Buffer | null;

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(WorkspaceSmtpServerEntity)
    private readonly repo: Repository<WorkspaceSmtpServerEntity>,
    private readonly entitlements: EntitlementsService,
  ) {
    this.encryptionKey = parseEncryptionKey(config.get<string>('encryption.secretKey') ?? '');
  }

  private view(row: WorkspaceSmtpServerEntity): EmailServerView {
    return {
      id: row.id,
      workspaceId: row.workspaceId,
      name: row.name,
      host: row.host,
      port: row.port,
      secure: row.secure,
      username: row.username,
      hasPassword: Boolean(row.passwordEncrypted),
      fromAddress: row.fromAddress,
      active: row.active,
      verifiedAt: row.verifiedAt ? row.verifiedAt.toISOString() : null,
      lastError: row.lastError,
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : new Date().toISOString(),
    };
  }

  async list(workspaceId: number): Promise<EmailServerView[]> {
    const rows = await this.repo.find({ where: { workspaceId }, order: { id: 'ASC' } });
    return rows.map((row) => this.view(row));
  }

  async create(workspaceId: number, input: EmailServerInput): Promise<EmailServerView> {
    await this.entitlements.assert(workspaceId, 'smtpServers');
    const row = this.repo.create({
      workspaceId,
      name: '',
      host: '',
      port: 587,
      secure: false,
      username: null,
      passwordEncrypted: null,
      fromAddress: '',
      active: true,
      verifiedAt: null,
      lastError: null,
    });
    this.apply(row, input, true);
    const saved = await this.repo.save(row);
    return this.view(saved);
  }

  async update(id: number, workspaceId: number, input: EmailServerInput): Promise<EmailServerView> {
    const row = await this.repo.findOne({ where: { id, workspaceId } });
    if (!row) throw new NotFoundException(`SMTP server #${id} not found`);
    this.apply(row, input, false);
    const saved = await this.repo.save(row);
    return this.view(saved);
  }

  async remove(id: number, workspaceId: number): Promise<{ deleted: boolean }> {
    const row = await this.repo.findOne({ where: { id, workspaceId } });
    if (!row) throw new NotFoundException(`SMTP server #${id} not found`);
    // Subscriptions keep their row; the foreign key is ON DELETE SET NULL, which returns
    // them to the department default instead of leaving a dangling id.
    await this.repo.delete({ id });
    return { deleted: true };
  }

  /** Opens a connection and authenticates, and records the outcome on the row. */
  async verify(id: number, workspaceId: number): Promise<EmailServerView> {
    const row = await this.repo.findOne({ where: { id, workspaceId } });
    if (!row) throw new NotFoundException(`SMTP server #${id} not found`);
    const timeout = this.config.get<number>('email.timeoutMs') ?? 10_000;
    const transport = createTransport({
      host: row.host,
      port: row.port,
      secure: row.secure,
      auth: row.username
        ? { user: row.username, pass: this.decrypt(row) }
        : undefined,
      connectionTimeout: timeout,
      greetingTimeout: timeout,
      socketTimeout: timeout,
    });
    try {
      await transport.verify();
      row.verifiedAt = new Date();
      row.lastError = null;
      await this.repo.save(row);
      return this.view(row);
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code ?? '')
        : '';
      const message = error instanceof Error ? error.message : 'unknown error';
      row.lastError = `${row.host}:${row.port}${code ? ` [${code}]` : ''}: ${message}`.slice(0, 300);
      await this.repo.save(row);
      throw new BadRequestException(`SMTP check failed for ${row.host}:${row.port}${code ? ` (${code})` : ''}: ${message}`.slice(0, 300));
    } finally {
      transport.close();
    }
  }

  /**
   * The relay for one subscription. Throws rather than falling back: a subscription that
   * names a server must use that server, or the operator must be told why it cannot.
   */
  async resolve(id: number, workspaceId?: number | null): Promise<ResolvedEmailServer> {
    const row = await this.repo.findOne({
      where: workspaceId === undefined || workspaceId === null ? { id } : { id, workspaceId },
    });
    if (!row) throw new BadRequestException(`SMTP server #${id} no longer exists`);
    if (!row.active) throw new BadRequestException(`SMTP server "${row.name}" is disabled`);
    return {
      host: row.host,
      port: row.port,
      secure: row.secure,
      user: row.username ?? '',
      pass: this.decrypt(row),
      from: row.fromAddress,
      version: row.updatedAt ? row.updatedAt.toISOString() : String(row.id),
    };
  }

  async assertUsable(id: number, workspaceId: number): Promise<void> {
    const row = await this.repo.findOne({ where: { id, workspaceId } });
    if (!row) throw new BadRequestException(`SMTP server #${id} does not belong to this department`);
  }

  private decrypt(row: WorkspaceSmtpServerEntity): string {
    if (!row.passwordEncrypted) return '';
    if (!this.encryptionKey) {
      throw new BadRequestException(
        'ENCRYPTION_SECRET_KEY must be configured before an SMTP password can be used',
      );
    }
    return openSecret(this.encryptionKey, row.passwordEncrypted);
  }

  private apply(row: WorkspaceSmtpServerEntity, input: EmailServerInput, creating: boolean): void {
    if (input.name !== undefined || creating) {
      const name = String(input.name ?? '').trim();
      if (!name || name.length > 120) throw new BadRequestException('name is required and must be at most 120 characters');
      row.name = name;
    }
    if (input.host !== undefined || creating) {
      const host = String(input.host ?? '').trim();
      if (!host || host.length > 255 || /[/\\\s]/.test(host) || host.includes('://')) {
        throw new BadRequestException('host must be a hostname without a scheme or path');
      }
      row.host = host;
    }
    if (input.port !== undefined) {
      const port = Number(input.port);
      if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new BadRequestException('port must be a whole number between 1 and 65535');
      }
      row.port = port;
    }
    if (input.secure !== undefined) row.secure = Boolean(input.secure);
    if (input.username !== undefined) {
      const username = input.username === null ? '' : String(input.username).trim();
      if (username.length > 320) throw new BadRequestException('username is too long');
      row.username = username || null;
    }
    if (input.password !== undefined) {
      if (input.password === null || input.password === '') {
        row.passwordEncrypted = null;
      } else {
        const password = String(input.password);
        if (password.length > 512) throw new BadRequestException('password is too long');
        if (!this.encryptionKey) {
          throw new BadRequestException(
            'ENCRYPTION_SECRET_KEY must be configured before an SMTP password can be stored',
          );
        }
        row.passwordEncrypted = sealSecret(this.encryptionKey, password);
      }
    }
    if (input.fromAddress !== undefined || creating) {
      const from = String(input.fromAddress ?? '').trim();
      if (!FROM_PATTERN.test(from) || from.length > 320) {
        throw new BadRequestException('fromAddress must be a valid email address');
      }
      row.fromAddress = from;
    }
    if (input.active !== undefined) row.active = Boolean(input.active);
  }
}
