import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConsoleAccountsService } from './console-accounts.service';
import type { UserEntity } from '../../core/entities/user.entity';

function harness(options: { adminUser?: string; adminPass?: string } = {}) {
  const rows: UserEntity[] = [];
  let sequence = 0;
  const repo = {
    create: (value: Partial<UserEntity>) => ({ ...value }) as UserEntity,
    save: async (value: UserEntity) => {
      if (!value.id) {
        sequence += 1;
        value.id = sequence;
        value.createdAt = new Date('2026-11-06T00:00:00Z');
        rows.push(value);
      }
      return value;
    },
    count: async ({ where }: { where: Partial<UserEntity> }) => rows.filter((row) => (
      (where.realm === undefined || row.realm === where.realm)
      && (where.isActive === undefined || row.isActive === where.isActive)
    )).length,
    find: async ({ where }: { where: Partial<UserEntity> }) => rows.filter((row) => (
      where.realm === undefined || row.realm === where.realm
    )),
    findOne: async ({ where }: { where: Partial<UserEntity> }) => rows.find((row) => (
      (where.id === undefined || row.id === where.id)
      && (where.username === undefined || row.username === where.username)
      && (where.realm === undefined || row.realm === where.realm)
    )) ?? null,
  };
  const config = {
    get: () => ({
      adminUser: options.adminUser ?? 'console',
      adminPass: options.adminPass ?? 'console-password',
    }),
  };
  const audit = { record: async () => undefined };
  return {
    service: new ConsoleAccountsService(repo as never, config as never, audit as never),
    rows,
  };
}

test('the first console account is bootstrapped once from the environment', async () => {
  const { service, rows } = harness();
  await service.ensureBootstrap();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].username, 'console');
  assert.equal(rows[0].realm, 'console');
  assert.equal(rows[0].role, 'admin');
  assert.equal(rows[0].passwordHash.startsWith('scrypt$'), true);

  // A second boot must not overwrite the live account or reset its password.
  const passwordHash = rows[0].passwordHash;
  await service.ensureBootstrap();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].passwordHash, passwordHash);
});

test('no account is created when the environment is empty', async () => {
  const { service, rows } = harness({ adminUser: '', adminPass: '' });
  await service.ensureBootstrap();
  assert.equal(rows.length, 0);
});

test('a short bootstrap password is refused instead of creating a weak account', async () => {
  const { service, rows } = harness({ adminPass: 'short' });
  await service.ensureBootstrap();
  assert.equal(rows.length, 0);
});

test('the last active console account cannot be disabled', async () => {
  const { service, rows } = harness();
  await service.ensureBootstrap();
  await assert.rejects(
    () => service.update({ id: 99, username: 'operator' }, rows[0].id, { isActive: false }),
    /At least one active console account/,
  );
});

test('a console account can be disabled while another one stays active', async () => {
  const { service } = harness();
  await service.ensureBootstrap();
  const second = await service.create({ id: 1, username: 'console' }, {
    username: 'second',
    password: 'second-password',
  });
  const updated = await service.update({ id: 1, username: 'console' }, second.id, { isActive: false });
  assert.equal(updated.isActive, false);
});

test('console usernames are unique inside the console realm only', async () => {
  const { service, rows } = harness();
  await service.ensureBootstrap();
  await assert.rejects(
    () => service.create({ id: 1, username: 'console' }, { username: 'console', password: 'another-password' }),
    /already exists/,
  );
  assert.equal(rows.length, 1);
});
