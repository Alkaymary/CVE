import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { UserEntity } from '../../core/entities/user.entity';
import { UsersService } from './users.service';

export interface SafeUser {
  id: number;
  username: string;
  displayName: string;
  role: string;
  isActive: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');
    return `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`;
  }

  checkPassword(password: string, stored: string): boolean {
    const [algo, salt, hash] = String(stored || '').split('$');
    if (algo !== 'scrypt' || !salt || !hash) return false;
    try {
      const derived = scryptSync(password, salt, 64);
      const expected = Buffer.from(hash, 'hex');
      return derived.length === expected.length && timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  toSafe(user: UserEntity): SafeUser {
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName || user.username,
      role: user.role,
      isActive: user.isActive,
    };
  }

  async validate(username: string, password: string): Promise<SafeUser | null> {
    const user = await this.users.findByUsername((username || '').trim());
    if (!user || !user.isActive) return null;
    if (!this.checkPassword(password || '', user.passwordHash)) return null;
    return this.toSafe(user);
  }

  async login(username: string, password: string): Promise<{ accessToken: string; user: SafeUser }> {
    const user = await this.validate(username, password);
    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      username: user.username,
      role: user.role,
    });
    return { accessToken, user };
  }
}
