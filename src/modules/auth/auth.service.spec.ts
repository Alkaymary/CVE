import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
// The fixtures are bare user rows: a real member always has a membership, so the
// session role for these synthetic accounts is the platform fallback.
const sampleMembership = {
  workspaceId: 1,
  workspaceName: 'Dept',
  role: 'member',
  permissions: [],
  scopeAll: true,
  expiresAt: null,
};
const membershipsStub = {
  forUser: async () => [sampleMembership],
  forUsers: async () => new Map<string, unknown[]>(),
  upsert: async () => ({}),
  remove: async () => {},
  workspaceIdsForUser: async () => [],
};

import { AuthService } from './auth.service';
import { LoginThrottleService } from './login-throttle.service';
import { UsersService } from './users.service';
import { UserEntity } from '../../core/entities/user.entity';
import { DomainEvents } from '../../core/events/domain-events';
import { AUTH_LOGIN, USER_CREATED } from '../../core/events/operational-events';
import { TwoFactorService } from './two-factor.service';

describe('authentication integration events', () => {
  function fixture(options: { memberships?: unknown[]; linked?: number[] } = {}) {
    const events = new DomainEvents();
    const user = Object.assign(new UserEntity(), { id: 8, username: 'analyst', role: 'member', isActive: true, realm: 'app' });
    const userRepo = {
      findOne: async () => user,
      save: async (value: UserEntity) => value,
    };
    const manager = { transaction: true, getRepository: () => userRepo };
    const users = { findByUsername: async () => user };
    const jwt = { signAsync: async () => 'private-jwt' };
    const db = { transaction: async (work: (value: unknown) => Promise<unknown>) => work(manager) };
    const twoFactor = {
      encryptSecret: (secret: string) => `encrypted:${secret}`,
      verifyTotp: () => null,
    };
    const memberships = {
      ...membershipsStub,
      forUser: async () => options.memberships ?? [sampleMembership],
      workspaceIdsForUser: async () => options.linked ?? [],
    };
    const service = new AuthService(
      users as never,
      jwt as never,
      jwt as never,
      db as never,
      events,
      twoFactor as never,
      memberships as never,
      new LoginThrottleService({ get: () => undefined } as never, { query: async () => [] } as never),
    );
    user.passwordHash = service.hashPassword('private-password');
    return { service, user, events, manager };
  }

  it('records only successful logins and excludes passwords and tokens', async () => {
    const { service, events, manager } = fixture();
    const calls: unknown[] = [];
    events.onDurable(AUTH_LOGIN, (payload, eventManager) => {
      assert.equal(eventManager, manager);
      calls.push(payload);
    });
    await assert.rejects(service.login('analyst', 'wrong'), /Invalid username or password/);
    assert.equal(calls.length, 0);
    const result = await service.login('analyst', 'private-password');
    assert.equal(result.accessToken, 'private-jwt');
    assert.deepEqual(calls, [{ userId: 8, username: 'analyst', role: 'member', isActive: true, realm: 'app' }]);
  });

  it('refuses a session for an account with no active department membership', async () => {
    const { service } = fixture({ memberships: [] });
    await assert.rejects(
      service.login('analyst', 'private-password'),
      /no active department membership/,
    );
  });

  it('names an ended membership when the account was linked before', async () => {
    const { service } = fixture({ memberships: [], linked: [4] });
    await assert.rejects(
      service.login('analyst', 'private-password'),
      /expired or was revoked/,
    );
  });

  it('changes the password only when the current one is correct', async () => {
    const { service } = fixture();
    await assert.rejects(
      service.changePassword(8, 'wrong-password', 'New-Pass-123'),
      /Current password is incorrect/,
    );
    await assert.rejects(service.changePassword(8, 'private-password', 'short'), /at least 8/);
    await assert.rejects(
      service.changePassword(8, 'private-password', 'private-password'),
      /must differ/,
    );
    await service.changePassword(8, 'private-password', 'New-Pass-123');
    const session = await service.login('analyst', 'New-Pass-123');
    assert.equal('accessToken' in session, true);
    await assert.rejects(service.login('analyst', 'private-password'), /Invalid username or password/);
  });

  it('requires a challenge instead of issuing a session when MFA is enabled', async () => {
    const { user } = fixture();
    user.mfaEnabled = true;
    user.mfaRequired = true;
    user.mfaSecretEncrypted = 'encrypted:secret';
    let signedPayload: Record<string, unknown> | null = null;
    const jwt = {
      signAsync: async (payload: Record<string, unknown>) => {
        signedPayload = payload;
        return 'mfa-challenge';
      },
    };
    const users = { findByUsername: async () => user };
    const serviceWithMfa = new AuthService(
      users as never,
      jwt as never,
      jwt as never,
      { transaction: async () => { throw new Error('must not create a session'); } } as never,
      new DomainEvents(),
      {} as never,
      membershipsStub as never,
      new LoginThrottleService({ get: () => undefined } as never, { query: async () => [] } as never),
    );
    const result = await serviceWithMfa.login('analyst', 'private-password');
    assert.equal('accessToken' in result, false);
    assert.equal(result.mfaRequired, true);
    assert.equal(result.mfaSetupRequired, false);
    assert.equal((result as { challengeToken: string }).challengeToken, 'mfa-challenge');
    assert.deepEqual(signedPayload, {
      sub: user.id,
      tokenType: 'mfa_challenge',
      purpose: 'verify',
      realm: 'app',
    });
  });

  it('records a successful MFA login once and rejects replay of the same TOTP step', async () => {
    const OriginalDate = Date;
    const now = 59_000;
    Date.now = () => now;
    try {
      const config = {
        get: () => ({
          jwtSecret: 'test-jwt-secret',
          twoFactorEncryptionKey: 'test-encryption-key',
          twoFactorIssuer: 'CVEM Test',
        }),
      };
      const twoFactor = new TwoFactorService(config as never);
      const user = Object.assign(new UserEntity(), {
        id: 11,
        username: 'mfa-user',
        displayName: 'MFA User',
        role: 'analyst',
        isActive: true,
        realm: 'app',
        mfaEnabled: true,
        mfaRequired: true,
        mfaSecretEncrypted: twoFactor.encryptSecret(
          'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
        ),
        mfaRecoveryCodeHashes: [],
        mfaLastUsedStep: 0,
        mfaFailedAttempts: 0,
        mfaLockedUntil: null,
      });
      let signedAccess = 0;
      const jwt = {
        signAsync: async (payload: { tokenType?: string }) => {
          if (payload.tokenType === 'access') signedAccess += 1;
          return payload.tokenType === 'access' ? 'access-token' : 'challenge-token';
        },
        verifyAsync: async () => ({
          sub: user.id,
          tokenType: 'mfa_challenge',
          purpose: 'verify',
        }),
      };
      const repo = {
        findOne: async () => user,
        save: async (value: UserEntity) => value,
      };
      const manager = { getRepository: () => repo };
      const events = new DomainEvents();
      const loginEvents: unknown[] = [];
      events.onDurable(AUTH_LOGIN, (payload) => loginEvents.push(payload));
      const service = new AuthService(
        { findByUsername: async () => user } as never,
        jwt as never,
        jwt as never,
        { transaction: async (work: (value: unknown) => Promise<unknown>) => work(manager) } as never,
        events,
        twoFactor,
        membershipsStub as never,
        new LoginThrottleService({ get: () => undefined } as never, { query: async () => [] } as never),
      );
      user.passwordHash = service.hashPassword('private-password');

      const challenge = await service.login('mfa-user', 'private-password');
      assert.equal(challenge.mfaRequired, true);
      const completed = await service.verifyLogin('challenge-token', '287082');
      assert.equal(completed.accessToken, 'access-token');
      assert.equal(signedAccess, 1);
      assert.deepEqual(loginEvents, [{
        userId: 11,
        username: 'mfa-user',
        role: 'member',
        isActive: true,
        realm: 'app',
      }]);

      await assert.rejects(
        service.verifyLogin('challenge-token', '287082'),
        /Invalid two-factor code/,
      );
      assert.equal(user.mfaFailedAttempts, 1);
      for (let attempt = 0; attempt < 4; attempt += 1) {
        await assert.rejects(
          service.verifyLogin('challenge-token', '287082'),
          /Invalid two-factor code/,
        );
      }
      assert.ok(user.mfaLockedUntil instanceof Date);
      assert.ok(user.mfaLockedUntil.getTime() > now);
      await assert.rejects(
        service.verifyLogin('challenge-token', '287082'),
        /Too many two-factor attempts/,
      );
    } finally {
      Date.now = OriginalDate.now.bind(OriginalDate);
    }
  });

  it('does not record inactive users and does not return a token if durable recording fails', async () => {
    const { service, events, user } = fixture();
    events.onDurable(AUTH_LOGIN, () => { throw new Error('outbox unavailable'); });
    user.isActive = false;
    await assert.rejects(service.login('analyst', 'private-password'), /Invalid username or password/);
    user.isActive = true;
    await assert.rejects(service.login('analyst', 'private-password'), /outbox unavailable/);
  });

  it('creates accounts and their safe notification using the same transaction', async () => {
    const events = new DomainEvents();
    const calls: unknown[] = [];
    let committed = false;
    const transactionalRepo = {
      create: (value: Partial<UserEntity>) => value,
      save: async (value: Partial<UserEntity>) => ({ ...value, id: 9 }),
      delete: async () => ({ affected: 0 }),
    };
    const manager = { getRepository: () => transactionalRepo };
    const repo = {
      findOne: async () => null,
      manager: { transaction: async (work: (value: unknown) => Promise<unknown>) => {
        const result = await work(manager);
        committed = true;
        return result;
      } },
    };
    const scopeStub = {
      assertTopologyNodesExist: async () => {},
      assertScopeSubset: async () => {},
    };
    const service = new UsersService(
      repo as never,
      {} as never,
      events,
      {} as never,
      {} as never,
      scopeStub as never,
      { defaultId: async () => 1, exists: async () => true } as never,
      membershipsStub as never,
    );
    const off = events.onDurable(USER_CREATED, (payload, eventManager) => {
      assert.equal(eventManager, manager);
      assert.equal(committed, false);
      calls.push(payload);
    });
    const actor = { id: 1, role: 'admin', scopeAll: true, permissions: ['*'] };
    const result = await service.create(actor, { username: 'new-user', password: 'private-password' });
    assert.equal(committed, true);
    assert.equal('passwordHash' in result, false);
    assert.deepEqual(calls, [{ userId: 9, username: 'new-user', role: 'viewer', isActive: true, realm: 'app' }]);
    off();
    committed = false;
    events.onDurable(USER_CREATED, () => { throw new Error('outbox unavailable'); });
    await assert.rejects(service.create(actor, { username: 'another-user', password: 'private-password' }), /outbox unavailable/);
    assert.equal(committed, false);
  });
});
