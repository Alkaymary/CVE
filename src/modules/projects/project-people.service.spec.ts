import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ProjectPeopleService } from './project-people.service';

interface Row { id?: number; [key: string]: unknown }

function repo<T extends Row>(rows: T[]) {
  let sequence = rows.length;
  // TypeORM operators (In, IsNull, ...) arrive as objects with a _value field.
  const equals = (left: unknown, right: unknown): boolean => {
    if (right && typeof right === 'object' && '_value' in (right as Record<string, unknown>)) {
      const value = (right as { _value: unknown })._value;
      return Array.isArray(value) ? value.includes(left) : left === value;
    }
    return left === right;
  };
  const matches = (row: T, where?: Record<string, unknown>) => !where
    || Object.entries(where).every(([key, value]) => equals(row[key], value));
  const api = {
    rows,
    find: async (options?: { where?: Record<string, unknown> }) => rows.filter((row) => matches(row, options?.where)),
    findOne: async (options?: { where?: Record<string, unknown> }) => rows.find((row) => matches(row, options?.where)) ?? null,
    create: (value: T) => value,
    save: async (value: T) => {
      if (value.id === undefined) {
        sequence += 1;
        value.id = sequence;
        rows.push(value);
      } else {
        const index = rows.findIndex((row) => row.id === value.id);
        if (index >= 0) rows[index] = value;
      }
      return value;
    },
    count: async (options?: { where?: Record<string, unknown> }) => rows.filter((row) => matches(row, options?.where)).length,
    update: async (criteria: Record<string, unknown>, patch: Record<string, unknown>) => {
      rows.filter((row) => matches(row, criteria)).forEach((row) => Object.assign(row, patch));
      return { affected: 1 };
    },
    delete: async (criteria: Record<string, unknown>) => {
      for (let index = rows.length - 1; index >= 0; index -= 1) {
        if (matches(rows[index], criteria)) rows.splice(index, 1);
      }
      return { affected: 1 };
    },
  };
  return api;
}

function build(options: {
  memberships?: Array<{ workspaceId: number; role: string }>;
  users?: Array<Record<string, unknown>>;
} = {}) {
  const people = repo([
    { id: 1, workspaceId: 1, fullName: 'Sara Hassan', isActive: true, ownerType: 'business', contactPreference: 'email' },
    { id: 2, workspaceId: 1, fullName: 'Omar Kadhim', isActive: true, ownerType: 'security', contactPreference: 'phone' },
  ]);
  const owners = repo([]);
  const members = repo([]);
  const projects = repo([{ id: 10, workspaceId: 1, key: 'ASM-001', name: 'Platform', status: 'active' }]);
  const users = repo((options.users ?? [
    { id: 2, username: 'viewer1', displayName: 'Test Viewer', isActive: true },
    { id: 26, username: 'ali', displayName: 'Ali', isActive: true },
  ]) as Row[]);
  const memberships = {
    forUser: async (userId: number) => (userId === 2
      ? [{ workspaceId: 1, role: 'viewer' }]
      : (options.memberships ?? [])),
  };
  const audit = { record: async () => undefined };
  const service = new ProjectPeopleService(
    people as never,
    owners as never,
    members as never,
    projects as never,
    users as never,
    memberships as never,
    audit as never,
  );
  const manager = { id: 9, role: 'manager', workspaceId: 1 };
  return { service, owners, members, manager };
}

describe('project people service', () => {
  it('makes the first owner primary even when the request does not ask for it', async () => {
    const { service, manager } = build();
    const owner = await service.addOwner(manager as never, 10, { personId: 1 });
    assert.equal(owner.isPrimary, true);
    assert.equal(owner.receivesFindingAlerts, true);
    assert.equal(owner.person?.fullName, 'Sara Hassan');
  });

  it('lets a manager mute finding alerts for one owner', async () => {
    const { service, manager } = build();
    const owner = await service.addOwner(manager as never, 10, { personId: 1 });
    const updated = await service.updateOwner(manager as never, 10, owner.id, { receivesFindingAlerts: false });
    assert.equal(updated.receivesFindingAlerts, false);
    assert.equal(updated.isPrimary, true);
  });

  it('keeps one primary owner and promotes on request', async () => {
    const { service, manager } = build();
    await service.addOwner(manager as never, 10, { personId: 1 });
    const second = await service.addOwner(manager as never, 10, { personId: 2 });
    assert.equal(second.isPrimary, false);
    await service.updateOwner(manager as never, 10, second.id, { isPrimary: true });
    const list = await service.listOwners(manager as never, 10);
    const primaryByName = Object.fromEntries(list.map((row) => [row.person?.fullName, row.isPrimary]));
    assert.deepEqual(primaryByName, { 'Omar Kadhim': true, 'Sara Hassan': false });
  });

  it('refuses the same person twice', async () => {
    const { service, manager } = build();
    await service.addOwner(manager as never, 10, { personId: 1 });
    await assert.rejects(
      service.addOwner(manager as never, 10, { personId: 1 }),
      /already owns the project/,
    );
  });

  it('adds only department members as project members', async () => {
    const { service, manager } = build();
    const member = await service.addMember(manager as never, 10, { userId: 2, role: 'analyst' });
    assert.equal(member.username, 'viewer1');
    assert.equal(member.role, 'analyst');
    await assert.rejects(
      service.addMember(manager as never, 10, { userId: 26, role: 'viewer' }),
      /not a member of the department/,
    );
  });

  it('rejects an unknown project role', async () => {
    const { service, manager } = build();
    await assert.rejects(
      service.addMember(manager as never, 10, { userId: 2, role: 'god' }),
      /Role must be one of/,
    );
  });

  it('refuses to remove the last primary owner', async () => {
    const { service, manager } = build();
    const owner = await service.addOwner(manager as never, 10, { personId: 1 });
    await service.removeOwner(manager as never, 10, owner.id);
    const list = await service.listOwners(manager as never, 10);
    assert.equal(list.length, 0);
  });

  it('rejects a person from another department', async () => {
    const { service, manager } = build();
    await assert.rejects(
      service.getPerson({ id: 9, role: 'manager', workspaceId: 2 } as never, 1),
      /belongs to another department/,
    );
  });
});
