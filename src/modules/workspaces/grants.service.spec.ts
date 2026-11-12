import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';
import { GrantsService } from './grants.service';
import type { WorkspaceGrantEntity } from '../../core/entities/workspace-grant.entity';

const hash = (code: string) => createHash('sha256').update(code).digest('hex');

function build(options: { grant?: Partial<WorkspaceGrantEntity> | null; membership?: Record<string, unknown> | null } = {}) {
  const grants: WorkspaceGrantEntity[] = [];
  const deletions: Array<Record<string, unknown>> = [];
  const memberships: Array<Record<string, unknown>> = [];
  const audits: Array<Record<string, unknown>> = [];
  const grant = {
    id: 1,
    workspaceId: 1,
    codeHash: hash('CODE-123'),
    role: 'analyst',
    permissions: ['assets:view'],
    scopeAll: true,
    expiresAt: new Date(Date.now() + 3_600_000),
    usedAt: null,
    usedBy: null,
    createdBy: 9,
    createdAt: new Date(),
    revokedAt: null,
    ...options.grant,
  } as WorkspaceGrantEntity;

  const service = new GrantsService(
    {
      create: (value: object) => value,
      save: async (value: WorkspaceGrantEntity) => { grants.push(value); return value; },
      findOne: async () => (options.grant === null ? null : grant),
      delete: async (criteria: Record<string, unknown>) => { deletions.push(criteria); return { affected: 0 }; },
      find: async () => [grant],
    } as never,
    {
      findOne: async () => ({ id: 1, name: 'Acme', slug: 'acme', status: 'active' }),
    } as never,
    {
      findOne: async () => options.membership ?? null,
      create: (value: object) => value,
      save: async (value: Record<string, unknown>) => { memberships.push(value); return { id: 5, ...value }; },
    } as never,
    { record: async (value: Record<string, unknown>) => { audits.push(value); } } as never,
  );
  return { service, grant, memberships, audits, grants, deletions };
}

const admin = { id: 1, role: 'admin', username: 'master', workspaceId: null };

describe('GrantsService', () => {
  it('refuses an invalid role or a past deadline', async () => {
    const { service } = build();
    await assert.rejects(() => service.create(1, { role: 'god', expiresAt: new Date(Date.now() + 86_400_000).toISOString() }, admin), /role must be/);
    await assert.rejects(() => service.create(1, { role: 'viewer', expiresAt: new Date(Date.now() - 1000).toISOString() }, admin), /in the future/);
  });

  it('redeems a code once and copies the role, permissions and deadline', async () => {
    const { service, grant, memberships, audits } = build();
    const joined = await service.redeem('acme', 'CODE-123', { id: 7, username: 'guest', role: 'viewer', workspaceId: 2 });

    assert.equal(joined.role, 'analyst');
    assert.deepEqual(joined.permissions, ['assets:view']);
    assert.equal(joined.expiresAt, grant.expiresAt.toISOString());
    assert.ok(grant.usedAt, 'the grant is marked used');
    assert.equal(memberships.length, 1);
    assert.ok(audits.some((entry) => entry.action === 'grant.redeem'));
  });

  it('rejects an expired or already used code', async () => {
    const expired = build({ grant: { expiresAt: new Date(Date.now() - 1000) } });
    await assert.rejects(() => expired.service.redeem('acme', 'CODE-123', { id: 7 }), /expired/);

    const used = build({ grant: { usedAt: new Date() } });
    await assert.rejects(() => used.service.redeem('acme', 'CODE-123', { id: 7 }), /already used/);
  });

  it('drops expired unused codes when the department list is read', async () => {
    const { service, deletions } = build();
    await service.list(1, { id: 4, role: 'manager', workspaceId: 1 });
    assert.equal(deletions.length, 1);
    assert.equal(deletions[0].workspaceId, 1);
    assert.ok(deletions[0].expiresAt, 'the purge targets a deadline');
    assert.ok('usedAt' in deletions[0] && 'revokedAt' in deletions[0], 'used and revoked codes are kept');
  });

  it('revoking a redeemed grant ends the access it created', async () => {
    const membership = { id: 55, userId: 7, workspaceId: 1, role: 'viewer', isActive: true };
    const { service, audits } = build({ grant: { usedAt: new Date(), usedBy: 7 }, membership });
    const revoked = await service.revoke(1, 1, { id: 9, username: 'owner', role: 'admin', workspaceId: null });
    assert.ok(revoked.revokedAt, 'the grant is marked revoked');
    assert.equal(membership.isActive, false, 'the membership it created is deactivated');
    assert.ok(audits.some((entry) => entry.action === 'grant.revoke'
      && (entry.metadata as { membershipRevoked?: boolean }).membershipRevoked === true));
  });

  it('revoking an unused grant leaves memberships alone', async () => {
    const membership = { id: 56, userId: 8, workspaceId: 1, role: 'viewer', isActive: true };
    const { service } = build({ membership });
    await service.revoke(1, 1, { id: 9, username: 'owner', role: 'admin', workspaceId: null });
    assert.equal(membership.isActive, true);
  });

  it('revoking an already revoked grant is a no-op', async () => {
    const membership = { id: 57, userId: 7, workspaceId: 1, role: 'viewer', isActive: true };
    const { service } = build({ grant: { usedAt: new Date(), usedBy: 7, revokedAt: new Date() }, membership });
    await service.revoke(1, 1, { id: 9, username: 'owner', role: 'admin', workspaceId: null });
    assert.equal(membership.isActive, true);
  });

  it('lets a manager of the workspace manage grants and rejects a foreign manager', async () => {
    const { service } = build();
    await assert.rejects(
      () => service.list(1, { id: 4, role: 'manager', workspaceId: 2 }),
      /own workspace/,
    );
    const list = await service.list(1, { id: 4, role: 'manager', workspaceId: 1 });
    assert.equal(list.length, 1);
  });
});
