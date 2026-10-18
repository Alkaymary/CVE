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
import { randomBytes, scryptSync } from 'node:crypto';
import { Repository } from 'typeorm';
import { AppConfig } from '../../config/configuration';
import { USER_ROLES, UserEntity } from '../../core/entities/user.entity';

export interface CreateUserInput {
  username: string;
  password: string;
  displayName?: string;
  role?: string;
}

export interface UpdateUserInput {
  displayName?: string;
  role?: string;
  isActive?: boolean;
  password?: string;
}

function assertRole(role: unknown): asserts role is string {
  if (typeof role !== 'string' || !USER_ROLES.includes(role as (typeof USER_ROLES)[number])) {
    throw new BadRequestException(`Role must be one of: ${USER_ROLES.join(', ')}`);
  }
}

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(UserEntity) private readonly repo: Repository<UserEntity>,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.repo.count();
    if (count > 0) return;
    const auth = this.config.get<AppConfig['auth']>('auth');
    const username = (auth?.adminUser || 'admin').trim() || 'admin';
    const password = auth?.adminPass || 'admin123';
    const salt = randomBytes(16).toString('hex');
    await this.repo.save(
      this.repo.create({
        username,
        passwordHash: `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`,
        displayName: 'Administrator',
        role: 'admin',
        isActive: true,
      }),
    );
    this.logger.warn(
      `Seeded default admin user "${username}". Change its password immediately (set ADMIN_USER/ADMIN_PASS env vars to override).`,
    );
  }

  private strip(user: UserEntity): Omit<UserEntity, 'passwordHash'> {
    const { passwordHash, ...rest } = user;
    return rest;
  }

  async list(): Promise<Omit<UserEntity, 'passwordHash'>[]> {
    const rows = await this.repo.find({ order: { id: 'ASC' } });
    return rows.map((u) => this.strip(u));
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    if (!username) return null;
    return this.repo.findOne({ where: { username } });
  }

  async findActive(id: number): Promise<Omit<UserEntity, 'passwordHash'> | null> {
    const user = await this.repo.findOne({ where: { id } });
    if (!user || !user.isActive) return null;
    return this.strip(user);
  }

  async create(input: CreateUserInput): Promise<Omit<UserEntity, 'passwordHash'>> {
    const username = (input.username || '').trim();
    if (!username) throw new BadRequestException('Username is required');
    if (!input.password || input.password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }
    const role = input.role ?? 'viewer';
    assertRole(role);
    const existing = await this.findByUsername(username);
    if (existing) throw new ConflictException('Username is already taken');
    const salt = randomBytes(16).toString('hex');
    const saved = await this.repo.save(
      this.repo.create({
        username,
        passwordHash: `scrypt$${salt}$${scryptSync(input.password, salt, 64).toString('hex')}`,
        displayName: (input.displayName || '').trim(),
        role,
        isActive: true,
      }),
    );
    return this.strip(saved);
  }

  private async activeAdminCount(exceptId?: number): Promise<number> {
    const admins = await this.repo.find({ where: { role: 'admin', isActive: true } });
    return admins.filter((a) => a.id !== exceptId).length;
  }

  async update(
    id: number,
    input: UpdateUserInput,
  ): Promise<Omit<UserEntity, 'passwordHash'>> {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    if (input.displayName !== undefined) user.displayName = input.displayName.trim();
    if (input.role !== undefined) {
      assertRole(input.role);
      if (user.role === 'admin' && input.role !== 'admin' && (await this.activeAdminCount(id)) < 1) {
        throw new BadRequestException('Cannot demote the last active admin');
      }
      user.role = input.role;
    }
    if (input.isActive !== undefined) {
      if (user.role === 'admin' && input.isActive === false && (await this.activeAdminCount(id)) < 1) {
        throw new BadRequestException('Cannot deactivate the last active admin');
      }
      user.isActive = input.isActive;
    }
    if (input.password !== undefined) {
      if (input.password.length < 8) {
        throw new BadRequestException('Password must be at least 8 characters');
      }
      const salt = randomBytes(16).toString('hex');
      user.passwordHash = `scrypt$${salt}$${scryptSync(input.password, salt, 64).toString('hex')}`;
    }
    return this.strip(await this.repo.save(user));
  }

  async remove(id: number, currentUserId: number): Promise<void> {
    if (id === currentUserId) {
      throw new BadRequestException('You cannot delete your own account');
    }
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    if (user.role === 'admin' && (await this.activeAdminCount(id)) < 1) {
      throw new BadRequestException('Cannot remove the last active admin');
    }
    await this.repo.delete(id);
  }
}
