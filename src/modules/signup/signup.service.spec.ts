import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { SignupService } from './signup.service';

interface RequestRow {
  id: number;
  username: string;
  email: string;
  passwordHash: string;
  displayName: string;
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  nationality: string | null;
  addressLine: string | null;
  phone: string | null;
  workspaceName: string;
  businessAddress: string | null;
  businessWebsite: string | null;
  businessPhone: string | null;
  planCode: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

function row(overrides: Partial<RequestRow> = {}): RequestRow {
  return {
    id: 1,
    username: 'alice',
    email: 'a@b.co',
    passwordHash: 'scrypt$x$y',
    displayName: 'Alice Smith',
    firstName: 'Alice',
    lastName: 'Smith',
    birthDate: '1990-01-01',
    nationality: 'IQ',
    addressLine: 'Baghdad',
    phone: '+964 700 000 0000',
    workspaceName: 'Acme',
    businessAddress: 'Karrada',
    businessWebsite: 'https://acme.example',
    businessPhone: '+964 700 111 1111',
    planCode: 'pro',
    tokenHash: 'h',
    expiresAt: new Date(Date.now() + 60_000),
    consumedAt: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    ...overrides,
  };
}

const INPUT = {
  firstName: 'Alice',
  lastName: 'Smith',
  birthDate: '1990-01-01',
  nationality: 'IQ',
  addressLine: 'Baghdad',
  phone: '+964 700 000 0000',
  email: 'A@B.co',
  username: 'alice',
  password: 'longpassword1',
  workspaceName: 'Acme',
  businessAddress: 'Karrada',
  businessWebsite: 'https://acme.example',
  businessPhone: '+964 700 111 1111',
  planCode: 'pro',
};

function build(options: { userTaken?: boolean; request?: RequestRow | null; pendingRows?: RequestRow[] } = {}) {
  const savedRequests: Array<Record<string, unknown>> = [];
  const deleted: unknown[] = [];
  const requests = {
    find: async () => options.pendingRows ?? [],
    findOne: async () => options.request ?? null,
    create: (value: Record<string, unknown>) => ({ ...value }),
    save: async (value: Record<string, unknown>) => {
      savedRequests.push(value);
      return value;
    },
    delete: async (criteria: unknown) => {
      deleted.push(criteria);
      return { affected: 1 };
    },
  };
  const users = {
    findOne: async () => (options.userTaken ? { id: 1 } : null),
    create: (value: Record<string, unknown>) => ({ id: 7, ...value }),
    save: async (value: Record<string, unknown>) => value,
  };
  const memberships = { create: (value: Record<string, unknown>) => value, save: async (value: unknown) => value };
  const workspaces = {
    create: async (name: string) => ({ id: 3, name, slug: 'acme' }),
    provision: async () => ({ status: 'ready' }),
    setBusiness: async () => undefined,
  };
  const billing = {
    assign: async () => ({}),
    plans: async () => [
      { code: 'free', name: 'Free' },
      { code: 'pro', name: 'Pro' },
    ],
  };
  const mailer = { sendVerification: async () => true };
  const audit = { record: async () => undefined };
  const service = new SignupService(
    requests as never,
    users as never,
    memberships as never,
    workspaces as never,
    billing as never,
    mailer as never,
    audit as never,
  );
  return { service, savedRequests, deleted };
}

test('signup rejects a username that is already taken', async () => {
  const { service } = build({ userTaken: true });
  await assert.rejects(() => service.signup(INPUT, '1.2.3.4'), ConflictException);
});

test('signup stores the profile, hashes and chosen plan', async () => {
  const { service, savedRequests } = build();
  const result = await service.signup(INPUT, '1.2.3.4');
  assert.equal(result.pending, true);
  assert.equal(result.emailSent, true);
  assert.equal(savedRequests.length, 1);
  const saved = savedRequests[0];
  assert.notEqual(saved.passwordHash, 'longpassword1');
  assert.match(String(saved.passwordHash), /^scrypt\$/);
  assert.equal(String(saved.tokenHash).length, 64);
  assert.equal(saved.email, 'a@b.co');
  assert.equal(saved.firstName, 'Alice');
  assert.equal(saved.lastName, 'Smith');
  assert.equal(saved.nationality, 'IQ');
  assert.equal(saved.planCode, 'pro');
  assert.equal(saved.displayName, 'Alice Smith');
});

test('signup rejects missing profile fields and unknown plans', async () => {
  const { service } = build();
  await assert.rejects(() => service.signup({ ...INPUT, firstName: '' }, '1.2.3.4'), BadRequestException);
  await assert.rejects(() => service.signup({ ...INPUT, phone: 'abc' }, '1.2.3.4'), BadRequestException);
  await assert.rejects(() => service.signup({ ...INPUT, birthDate: '2099-01-01' }, '1.2.3.4'), BadRequestException);
  await assert.rejects(() => service.signup({ ...INPUT, planCode: 'gold' }, '1.2.3.4'), BadRequestException);
});

test('verify rejects an unknown token', async () => {
  const { service } = build();
  await assert.rejects(() => service.verify('a'.repeat(64)), BadRequestException);
});

test('verify rejects a token that was already consumed', async () => {
  const { service } = build({ request: row({ consumedAt: new Date() }) });
  await assert.rejects(() => service.verify('a'.repeat(64)), ConflictException);
});

test('verify activates the account, provisions the workspace and consumes the token', async () => {
  const pending = row();
  const { service, savedRequests } = build({ request: pending });
  const result = await service.verify('a'.repeat(64));
  assert.equal(result.username, 'alice');
  assert.equal(result.workspaceId, 3);
  assert.equal(result.workspaceName, 'Acme');
  assert.ok(pending.consumedAt instanceof Date);
  assert.equal(savedRequests.length, 1);
});

test('pending returns the profile and plan for the console', async () => {
  const { service } = build({ pendingRows: [row(), row({ id: 2, username: 'bob', planCode: 'free' })] });
  const list = await service.pending();
  assert.equal(list.length, 2);
  assert.equal(list[0].firstName, 'Alice');
  assert.equal(list[0].planCode, 'pro');
  assert.equal(list[1].planCode, 'free');
});

test('approve activates a request without a token', async () => {
  const pending = row();
  const { service } = build({ request: pending });
  const result = await service.approve(1, { id: 1, username: 'console' });
  assert.equal(result.workspaceId, 3);
  assert.ok(pending.consumedAt instanceof Date);
});

test('approve rejects an unknown or already processed request', async () => {
  const { service } = build({ request: null });
  await assert.rejects(() => service.approve(99, { id: 1, username: 'console' }), NotFoundException);
  const consumed = build({ request: row({ consumedAt: new Date() }) }).service;
  await assert.rejects(() => consumed.approve(1, { id: 1, username: 'console' }), ConflictException);
});

test('reject deletes the pending request', async () => {
  const { service, deleted } = build({ request: row() });
  const result = await service.reject(1, { id: 1, username: 'console' });
  assert.deepEqual(result, { rejected: true });
  assert.equal(deleted.length, 1);
});
