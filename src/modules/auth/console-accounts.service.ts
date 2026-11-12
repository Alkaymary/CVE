import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppConfig } from '../../config/configuration';
import { UserEntity } from '../../core/entities/user.entity';
import { AuditService } from '../audit/audit.service';
import { hashPassword } from './password';

export interface ConsoleAccountView {
  id: number;
  username: string;
  displayName: string;
  isActive: boolean;
  mfaEnabled: boolean;
  mfaRequired: boolean;
  createdAt: Date;
}

export interface ConsoleActor {
  id: number;
  username: string;
}

export interface CreateConsoleAccountInput {
  username: string;
  password: string;
  displayName?: string;
}

export interface UpdateConsoleAccountInput {
  isActive?: boolean;
  password?: string;
  displayName?: string;
}

/**
 * Console identities (ADR-0029). They live in `users` with `realm = 'console'`
 * so audit attribution and grant ownership keep real, non-colliding ids, but no
 * application query lists them and no application login accepts them.
 */
@Injectable()
export class ConsoleAccountsService implements OnModuleInit {
  private readonly logger = new Logger('ConsoleAccounts');

  constructor(
    @InjectRepository(UserEntity) private readonly repo: Repository<UserEntity>,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.ensureBootstrap();
  }

  /**
   * Creates the first console account from `CONSOLE_ADMIN_USER` /
   * `CONSOLE_ADMIN_PASS` when none exists. It never overwrites an existing
   * account, so changing the environment later cannot reset a live password.
   */
  async ensureBootstrap(): Promise<void> {
    const consoleConfig = this.config.get<AppConfig['console']>('console');
    const username = (consoleConfig?.adminUser || '').trim();
    const password = consoleConfig?.adminPass || '';
    const existing = await this.repo.count({ where: { realm: 'console' } });
    if (existing > 0) return;
    if (!username || !password) {
      this.logger.warn(
        'No console account exists. Set CONSOLE_ADMIN_USER and CONSOLE_ADMIN_PASS, then restart, to create the first one.',
      );
      return;
    }
    if (password.length < 8) {
      this.logger.error('CONSOLE_ADMIN_PASS is shorter than 8 characters; the console account was not created.');
      return;
    }
    const created = await this.repo.save(this.repo.create({
      username,
      realm: 'console',
      passwordHash: hashPassword(password),
      displayName: 'Console administrator',
      role: 'admin',
      isActive: true,
      mfaEnabled: false,
      mfaRequired: false,
      parentUserId: null,
    }));
    await this.audit.record({
      workspaceId: null,
      actorType: 'system',
      action: 'console.account.bootstrap',
      category: 'security',
      severity: 'critical',
      targetType: 'console-user',
      targetId: created.id,
      targetLabel: created.username,
      outcome: 'success',
      summary: `Created the first console account ${created.username}`,
    });
    this.logger.log(`Created the first console account "${created.username}".`);
  }

  async list(): Promise<ConsoleAccountView[]> {
    const rows = await this.repo.find({ where: { realm: 'console' }, order: { id: 'ASC' } });
    return rows.map(toView);
  }

  async create(actor: ConsoleActor, input: CreateConsoleAccountInput): Promise<ConsoleAccountView> {
    const username = (input.username || '').trim();
    if (!username) throw new BadRequestException('Username is required');
    if (!input.password || input.password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }
    const existing = await this.repo.findOne({ where: { username, realm: 'console' } });
    if (existing) throw new ConflictException('A console account with this username already exists');
    const created = await this.repo.save(this.repo.create({
      username,
      realm: 'console',
      passwordHash: hashPassword(input.password),
      displayName: (input.displayName || '').trim(),
      role: 'admin',
      isActive: true,
      mfaEnabled: false,
      mfaRequired: false,
      parentUserId: null,
    }));
    await this.audit.record({
      workspaceId: null,
      actorUserId: actor.id,
      actorUsername: actor.username,
      actorType: 'console',
      action: 'console.account.create',
      category: 'security',
      severity: 'critical',
      targetType: 'console-user',
      targetId: created.id,
      targetLabel: created.username,
      outcome: 'success',
      summary: `${actor.username} created console account ${created.username}`,
    });
    return toView(created);
  }

  async update(
    actor: ConsoleActor,
    id: number,
    input: UpdateConsoleAccountInput,
  ): Promise<ConsoleAccountView> {
    const account = await this.repo.findOne({ where: { id, realm: 'console' } });
    if (!account) throw new NotFoundException('Console account not found');
    if (input.isActive === false) {
      const active = await this.repo.count({ where: { realm: 'console', isActive: true } });
      if (active <= 1 && account.isActive) {
        throw new BadRequestException('At least one active console account is required');
      }
    }
    if (input.password !== undefined) {
      if (input.password.length < 8) throw new BadRequestException('Password must be at least 8 characters');
      account.passwordHash = hashPassword(input.password);
    }
    if (input.displayName !== undefined) account.displayName = input.displayName.trim();
    if (input.isActive !== undefined) account.isActive = input.isActive;
    const saved = await this.repo.save(account);
    const changes = [
      ...(input.isActive !== undefined ? [{ field: 'isActive', after: input.isActive }] : []),
      ...(input.displayName !== undefined ? [{ field: 'displayName', after: input.displayName.trim() }] : []),
      ...(input.password !== undefined ? [{ field: 'password', redacted: true }] : []),
    ];
    await this.audit.record({
      workspaceId: null,
      actorUserId: actor.id,
      actorUsername: actor.username,
      actorType: 'console',
      action: 'console.account.update',
      category: 'security',
      severity: 'critical',
      targetType: 'console-user',
      targetId: saved.id,
      targetLabel: saved.username,
      outcome: 'success',
      summary: `${actor.username} updated console account ${saved.username}`,
      changes,
    });
    return toView(saved);
  }
}

function toView(user: UserEntity): ConsoleAccountView {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    isActive: user.isActive,
    mfaEnabled: Boolean(user.mfaEnabled),
    mfaRequired: Boolean(user.mfaRequired),
    createdAt: user.createdAt,
  };
}
