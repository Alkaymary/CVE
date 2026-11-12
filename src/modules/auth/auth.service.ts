import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource, EntityManager } from 'typeorm';
import { UserEntity } from '../../core/entities/user.entity';
import { DomainEvents } from '../../core/events/domain-events';
import { AUTH_LOGIN, toUserEvent } from '../../core/events/operational-events';
import { CONSOLE_JWT } from './console-jwt.provider';
import { LoginThrottleService, TooManyLoginAttemptsException } from './login-throttle.service';
import { checkPassword, hashPassword } from './password';
import { effectivePermissions } from './permissions';
import { MembershipSummary, MembershipsService } from './memberships.service';
import { TwoFactorService } from './two-factor.service';
import { UsersService } from './users.service';

/** Which login surface an account belongs to. */
export type AuthRealm = 'app' | 'console';

export interface SafeUser {
  id: number;
  username: string;
  displayName: string;
  realm: AuthRealm;
  role: string;
  isActive: boolean;
  mfaEnabled: boolean;
  mfaRequired: boolean;
  parentUserId: number | null;
  workspaceId: number | null;
  permissions: string[];
  scopeAll: boolean;
  memberships: MembershipSummary[];
}

export interface LoginSession {
  accessToken: string;
  user: SafeUser;
  mfaRequired: false;
  mfaSetupRequired: false;
}

export interface LoginChallenge {
  challengeToken: string;
  mfaRequired: boolean;
  mfaSetupRequired: boolean;
}

export type LoginResult = LoginSession | LoginChallenge;

export interface MfaProvision {
  secret: string;
  otpauthUri: string;
  qrCodeDataUrl: string;
}

export interface MfaSetupResult {
  user: SafeUser;
  recoveryCodes: string[];
}

interface ChallengePayload {
  sub: number;
  tokenType: 'mfa_challenge';
  purpose: 'verify' | 'setup';
  realm: AuthRealm;
}

const MFA_CHALLENGE_TTL = '5m';
const MFA_MAX_FAILURES = 5;
const MFA_LOCK_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    @Inject(CONSOLE_JWT) private readonly consoleJwt: JwtService,
    private readonly db: DataSource,
    private readonly events: DomainEvents,
    private readonly twoFactor: TwoFactorService,
    private readonly memberships: MembershipsService,
    private readonly throttle: LoginThrottleService,
  ) {}

  hashPassword(password: string): string {
    return hashPassword(password);
  }

  checkPassword(password: string, stored: string): boolean {
    return checkPassword(password, stored);
  }

  toSafe(user: UserEntity, memberships: MembershipSummary[] = [], active?: MembershipSummary): SafeUser {
    const platformAdmin = user.role === 'admin';
    const realm: AuthRealm = user.realm === 'console' ? 'console' : 'app';
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName || user.username,
      realm,
      role: platformAdmin ? 'admin' : (active?.role ?? 'member'),
      isActive: user.isActive,
      mfaEnabled: Boolean(user.mfaEnabled),
      mfaRequired: Boolean(user.mfaRequired),
      parentUserId: user.parentUserId ?? null,
      workspaceId: active?.workspaceId ?? null,
      permissions: platformAdmin ? ['*'] : (active?.permissions ?? []),
      scopeAll: platformAdmin ? true : (active?.scopeAll ?? true),
      memberships,
    };
  }

  /**
   * Login and session responses carry the departments the account can act in.
   * Tenant authority is read from the membership, never from the user row.
   */
  private async safeFor(user: UserEntity): Promise<SafeUser> {
    if (user.role === 'admin') return this.toSafe(user);
    const memberships = await this.memberships.forUser(user.id);
    return this.toSafe(user, memberships, memberships[0]);
  }

  async validate(username: string, password: string, realm: AuthRealm = 'app'): Promise<SafeUser | null> {
    const user = await this.validateCredentials(username, password, realm);
    return user ? await this.safeFor(user) : null;
  }

  private async validateCredentials(
    username: string,
    password: string,
    realm: AuthRealm = 'app',
  ): Promise<UserEntity | null> {
    const user = await this.users.findByUsername((username || '').trim(), realm);
    if (!user || !user.isActive) return null;
    if (!this.checkPassword(password || '', user.passwordHash)) return null;
    return user;
  }

  /**
   * Password sign-in. The account lock is checked against the durable columns
   * before the password hash is ever computed, a failed check is counted against
   * both the account (durable) and the client address (process-local), and a
   * success clears the account counter (ADR-0034).
   */
  async login(
    username: string,
    password: string,
    realm: AuthRealm = 'app',
    client: { ip?: string | null } = {},
  ): Promise<LoginResult> {
    const trimmed = (username || '').trim();
    const ip = client.ip ?? null;
    this.throttle.checkClient(ip);

    const user = await this.users.findByUsername(trimmed, realm);

    const lock = user ? this.throttle.accountLock(user) : null;
    if (lock !== null) {
      throw new TooManyLoginAttemptsException(lock, 'account');
    }

    if (!user || !user.isActive) {
      if (user) await this.throttle.recordAccountFailure(user.id);
      this.throttle.recordClientFailure(ip);
      throw new UnauthorizedException('Invalid username or password');
    }
    if (!this.checkPassword(password || '', user.passwordHash)) {
      await this.throttle.recordAccountFailure(user.id);
      this.throttle.recordClientFailure(ip);
      throw new UnauthorizedException('Invalid username or password');
    }

    await this.throttle.clearAccountFailure(user.id);
    if (user.mfaEnabled) {
      if (!user.mfaSecretEncrypted) {
        throw new UnauthorizedException('Two-factor authentication is not configured correctly');
      }
      return {
        challengeToken: await this.issueChallenge(user.id, 'verify', realm),
        mfaRequired: true,
        mfaSetupRequired: false,
      };
    }
    if (user.mfaRequired) {
      return {
        challengeToken: await this.issueChallenge(user.id, 'setup', realm),
        mfaRequired: false,
        mfaSetupRequired: true,
      };
    }
    return this.db.transaction((manager) => this.finishLogin(user, manager, realm));
  }

  async verifyLogin(
    challengeToken: string,
    code: string,
    realm: AuthRealm = 'app',
  ): Promise<LoginSession> {
    const payload = await this.readChallenge(challengeToken, 'verify', realm);
    const outcome = await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const user = await repo.findOne({
        where: { id: payload.sub },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user || !user.isActive || user.realm !== realm || !user.mfaEnabled || !user.mfaSecretEncrypted) {
        throw new UnauthorizedException('Invalid or expired two-factor challenge');
      }
      this.assertMfaNotLocked(user);
      const result = await this.verifyFactor(user, code);
      if (!result) {
        await this.saveMfaFailure(user, repo);
        return { ok: false as const };
      }
      this.applySuccessfulFactor(user, result.kind, result.step, result.remainingHashes);
      await repo.save(user);
      return { ok: true as const, session: await this.finishLogin(user, manager, realm) };
    });
    if (!outcome.ok) throw new UnauthorizedException('Invalid two-factor code');
    return outcome.session;
  }

  async beginLoginSetup(challengeToken: string, realm: AuthRealm = 'app'): Promise<MfaProvision> {
    const payload = await this.readChallenge(challengeToken, 'setup', realm);
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const user = await repo.findOne({
        where: { id: payload.sub },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user || !user.isActive || user.realm !== realm) {
        throw new UnauthorizedException('Invalid or expired setup challenge');
      }
      if (user.mfaEnabled) throw new ConflictException('Two-factor authentication is already enabled');
      return this.createProvision(user, repo);
    });
  }

  async confirmLoginSetup(
    challengeToken: string,
    code: string,
    realm: AuthRealm = 'app',
  ): Promise<LoginSession & { recoveryCodes: string[] }> {
    const payload = await this.readChallenge(challengeToken, 'setup', realm);
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const user = await repo.findOne({
        where: { id: payload.sub },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user || !user.isActive || user.realm !== realm || !user.mfaPendingSecretEncrypted) {
        throw new UnauthorizedException('Invalid or expired setup challenge');
      }
      const secret = this.twoFactor.decryptSecret(user.mfaPendingSecretEncrypted);
      const verification = this.twoFactor.verifyTotp(secret, code);
      if (!verification) throw new UnauthorizedException('Invalid two-factor code');
      const recovery = await this.twoFactor.generateRecoveryCodes();
      user.mfaSecretEncrypted = user.mfaPendingSecretEncrypted;
      user.mfaPendingSecretEncrypted = null;
      user.mfaEnabled = true;
      user.mfaRecoveryCodeHashes = recovery.hashes;
      user.mfaLastUsedStep = verification.step;
      user.mfaFailedAttempts = 0;
      user.mfaLockedUntil = null;
      await repo.save(user);
      const session = await this.finishLogin(user, manager, realm);
      return { ...session, recoveryCodes: recovery.codes };
    });
  }

  async mfaStatus(userId: number): Promise<{
    enabled: boolean;
    required: boolean;
    recoveryCodesRemaining: number;
  }> {
    const user = await this.users.findActiveEntity(userId);
    if (!user) throw new UnauthorizedException('User not found or deactivated');
    return {
      enabled: Boolean(user.mfaEnabled),
      required: Boolean(user.mfaRequired),
      recoveryCodesRemaining: Array.isArray(user.mfaRecoveryCodeHashes)
        ? user.mfaRecoveryCodeHashes.length
        : 0,
    };
  }

  /**
   * Self-service password change. The current password is the proof: a stolen
   * session alone must not be able to lock the owner out of the account.
   */
  async changePassword(userId: number, currentPassword: string, newPassword: string): Promise<void> {
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }
    if (newPassword.length > 128) {
      throw new BadRequestException('Password must be at most 128 characters');
    }
    await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const user = await repo.findOne({ where: { id: userId }, lock: { mode: 'pessimistic_write' } });
      if (!user || !user.isActive) throw new UnauthorizedException('User not found');
      if (!this.checkPassword(currentPassword || '', user.passwordHash)) {
        throw new BadRequestException('Current password is incorrect');
      }
      if (this.checkPassword(newPassword, user.passwordHash)) {
        throw new BadRequestException('The new password must differ from the current one');
      }
      user.passwordHash = this.hashPassword(newPassword);
      await repo.save(user);
    });
  }

  async startMfaSetup(userId: number, password: string): Promise<MfaProvision> {
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const user = await repo.findOne({
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user || !user.isActive) throw new UnauthorizedException('User not found');
      if (!this.checkPassword(password || '', user.passwordHash)) {
        throw new BadRequestException('Current password is incorrect');
      }
      if (user.mfaEnabled) {
        throw new ConflictException('Disable the current authenticator before setting up another');
      }
      return this.createProvision(user, repo);
    });
  }

  async confirmMfaSetup(userId: number, code: string): Promise<MfaSetupResult> {
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const user = await repo.findOne({
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user || !user.isActive || !user.mfaPendingSecretEncrypted) {
        throw new BadRequestException('Start authenticator setup first');
      }
      const secret = this.twoFactor.decryptSecret(user.mfaPendingSecretEncrypted);
      const verification = this.twoFactor.verifyTotp(secret, code);
      if (!verification) throw new UnauthorizedException('Invalid two-factor code');
      const recovery = await this.twoFactor.generateRecoveryCodes();
      user.mfaSecretEncrypted = user.mfaPendingSecretEncrypted;
      user.mfaPendingSecretEncrypted = null;
      user.mfaEnabled = true;
      user.mfaRecoveryCodeHashes = recovery.hashes;
      user.mfaLastUsedStep = verification.step;
      user.mfaFailedAttempts = 0;
      user.mfaLockedUntil = null;
      await repo.save(user);
      return { user: await this.safeFor(user), recoveryCodes: recovery.codes };
    });
  }

  async disableMfa(userId: number, password: string, code: string): Promise<SafeUser> {
    const outcome = await this.db.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const user = await repo.findOne({
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user || !user.isActive || !user.mfaEnabled || !user.mfaSecretEncrypted) {
        throw new BadRequestException('Two-factor authentication is not enabled');
      }
      if (!this.checkPassword(password || '', user.passwordHash)) {
        throw new BadRequestException('Current password is incorrect');
      }
      if (user.mfaRequired) {
        throw new BadRequestException(
          'Two-factor authentication is required by an administrator and cannot be disabled',
        );
      }
      // Both proofs are mandatory: the password alone must never remove the second
      // factor, and an empty code must not burn a failed-attempt slot.
      if (!String(code || '').trim()) {
        throw new BadRequestException('Enter the current authenticator code');
      }
      this.assertMfaNotLocked(user);
      const result = await this.verifyFactor(user, code);
      if (!result) {
        await this.saveMfaFailure(user, repo);
        return { ok: false as const };
      }
      user.mfaEnabled = false;
      user.mfaSecretEncrypted = null;
      user.mfaPendingSecretEncrypted = null;
      user.mfaRecoveryCodeHashes = [];
      user.mfaLastUsedStep = 0;
      user.mfaFailedAttempts = 0;
      user.mfaLockedUntil = null;
      await repo.save(user);
      return { ok: true as const, user: await this.safeFor(user) };
    });
    if (!outcome.ok) throw new BadRequestException('Invalid two-factor code');
    return outcome.user;
  }

  private async createProvision(
    user: UserEntity,
    repo: { save: (entity: UserEntity) => Promise<UserEntity> },
  ): Promise<MfaProvision> {
    const secret = this.twoFactor.generateSecret();
    user.mfaPendingSecretEncrypted = this.twoFactor.encryptSecret(secret);
    await repo.save(user);
    const otpauthUri = this.twoFactor.otpauthUri(user.username, secret);
    return {
      secret,
      otpauthUri,
      qrCodeDataUrl: await this.twoFactor.qrCodeDataUrl(otpauthUri),
    };
  }

  private async finishLogin(
    user: UserEntity,
    manager: EntityManager,
    realm: AuthRealm = 'app',
  ): Promise<LoginSession> {
    const safe = await this.safeFor(user);
    // A token that no guard will accept is not a session. An account whose
    // department access was revoked (or expired) gets the reason at the door.
    if (realm === 'app' && safe.role !== 'admin' && safe.memberships.length === 0) {
      // A token that no guard accepts is not a session. Say whether access was
      // ever granted and has now ended, so the client can explain it.
      const linked = await this.memberships.workspaceIdsForUser(user.id).catch(() => [] as number[]);
      throw new UnauthorizedException(
        linked.length > 0
          ? "This account's department access has expired or was revoked"
          : 'This account has no active department membership',
      );
    }
    const signer = realm === 'console' ? this.consoleJwt : this.jwt;
    const accessToken = await signer.signAsync({
      sub: user.id,
      username: user.username,
      role: user.role,
      realm,
      tokenType: 'access',
    });
    await this.events.emitDurable(AUTH_LOGIN, toUserEvent(safe), manager);
    return { accessToken, user: safe, mfaRequired: false, mfaSetupRequired: false };
  }

  private async issueChallenge(
    userId: number,
    purpose: ChallengePayload['purpose'],
    realm: AuthRealm = 'app',
  ): Promise<string> {
    const signer = realm === 'console' ? this.consoleJwt : this.jwt;
    return signer.signAsync(
      { sub: userId, tokenType: 'mfa_challenge', purpose, realm },
      { expiresIn: MFA_CHALLENGE_TTL },
    );
  }

  private async readChallenge(
    token: string,
    purpose: ChallengePayload['purpose'],
    realm: AuthRealm = 'app',
  ): Promise<ChallengePayload> {
    const signer = realm === 'console' ? this.consoleJwt : this.jwt;
    try {
      const payload = await signer.verifyAsync<ChallengePayload>(token || '');
      if (
        typeof payload.sub !== 'number'
        || payload.tokenType !== 'mfa_challenge'
        || payload.purpose !== purpose
        || (payload.realm || 'app') !== realm
      ) {
        throw new Error('wrong challenge type');
      }
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid or expired two-factor challenge');
    }
  }

  private assertMfaNotLocked(user: UserEntity): void {
    const lockedUntil = user.mfaLockedUntil ? new Date(user.mfaLockedUntil).getTime() : 0;
    if (lockedUntil > Date.now()) {
      throw new HttpException(
        'Too many two-factor attempts. Try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (lockedUntil > 0) {
      user.mfaLockedUntil = null;
      user.mfaFailedAttempts = 0;
    }
  }

  private async saveMfaFailure(
    user: UserEntity,
    repo: { save: (entity: UserEntity) => Promise<UserEntity> },
  ): Promise<void> {
    user.mfaFailedAttempts = Number(user.mfaFailedAttempts || 0) + 1;
    if (user.mfaFailedAttempts >= MFA_MAX_FAILURES) {
      user.mfaLockedUntil = new Date(Date.now() + MFA_LOCK_MS);
    }
    await repo.save(user);
  }

  private async verifyFactor(
    user: UserEntity,
    code: string,
  ): Promise<
    | { kind: 'totp'; step: number; remainingHashes: string[] }
    | { kind: 'recovery'; step: number; remainingHashes: string[] }
    | null
  > {
    if (!user.mfaSecretEncrypted) return null;
    const secret = this.twoFactor.decryptSecret(user.mfaSecretEncrypted);
    const totp = this.twoFactor.verifyTotp(secret, code);
    if (totp && totp.step > Number(user.mfaLastUsedStep || 0)) {
      return {
        kind: 'totp',
        step: totp.step,
        remainingHashes: Array.isArray(user.mfaRecoveryCodeHashes)
          ? user.mfaRecoveryCodeHashes
          : [],
      };
    }
    const recovery = await this.twoFactor.consumeRecoveryCode(
      Array.isArray(user.mfaRecoveryCodeHashes) ? user.mfaRecoveryCodeHashes : [],
      code,
    );
    if (recovery) {
      return {
        kind: 'recovery',
        step: Number(user.mfaLastUsedStep || 0),
        remainingHashes: recovery.remaining,
      };
    }
    return null;
  }

  private applySuccessfulFactor(
    user: UserEntity,
    kind: 'totp' | 'recovery',
    step: number,
    remainingHashes: string[],
  ): void {
    if (kind === 'totp') user.mfaLastUsedStep = Math.max(step, Number(user.mfaLastUsedStep || 0));
    user.mfaRecoveryCodeHashes = remainingHashes;
    user.mfaFailedAttempts = 0;
    user.mfaLockedUntil = null;
  }
}
