import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ForbiddenException } from '@nestjs/common';
import { AuditController } from './audit.controller';
import type { AuditEntryInput, AuditQuery } from './audit.service';

interface Captured {
  records: AuditEntryInput[];
  queries: AuditQuery[];
}

function controller(user: Record<string, unknown>): {
  controller: AuditController;
  captured: Captured;
  call: (scope?: string, workspaceId?: string) => Promise<unknown>;
} {
  const captured: Captured = { records: [], queries: [] };
  const audit = {
    record: async (input: AuditEntryInput) => { captured.records.push(input); },
    list: async (query: AuditQuery) => {
      captured.queries.push(query);
      return { entries: [], nextBefore: null };
    },
  };
  const anchors = { list: async () => [], verifyGlobal: async () => ({ ok: true }) };
  const instance = new AuditController(
    audit as unknown as ConstructorParameters<typeof AuditController>[0],
    anchors as unknown as ConstructorParameters<typeof AuditController>[1],
    { list: async () => ({ entries: [], nextBefore: null }), countByActor: async () => 0 } as never,
    { list: async () => ({ entries: [], nextBefore: null }), countByActor: async () => ({ actions: 0, failures: 0, reads: 0, lastAt: null }) } as never,
  );
  return {
    controller: instance,
    captured,
    call: (scope?: string, workspaceId?: string) => instance.list(
      { user } as never,
      undefined, undefined, undefined, undefined, undefined,
      workspaceId, scope,
    ),
  };
}

test('a department member is pinned to their own workspace', async () => {
  const { call, captured } = controller({ id: 9, username: 'analyst', role: 'analyst', workspaceId: 4, permissions: ['audit:view'] });
  await call();
  assert.equal(captured.queries[0].workspaceId, 4);
  assert.equal(captured.queries[0].allWorkspaces, false);
});

test('the global scope needs audit:global, not just audit:view', async () => {
  const { call } = controller({ id: 9, username: 'auditor', role: 'auditor', workspaceId: 4, permissions: ['audit:view', 'audit:export'] });
  await assert.rejects(() => call('all'), ForbiddenException);
});

test('the global scope reads every workspace and records the access itself', async () => {
  const { call, captured } = controller({ id: 2, username: 'master', role: 'admin', workspaceId: null, permissions: ['*'] });
  await call('all');
  assert.equal(captured.queries[0].allWorkspaces, true);
  assert.equal(captured.queries[0].workspaceId, null);
  assert.equal(captured.records[0].action, 'audit.global.view');
  assert.equal(captured.records[0].workspaceId, null);
  assert.equal(captured.records[0].severity, 'critical');
});

test('an administrator without a scope reads the platform chain', async () => {
  const { call, captured } = controller({ id: 2, username: 'master', role: 'admin', workspaceId: null, permissions: ['*'] });
  await call();
  assert.equal(captured.queries[0].workspaceId, null);
  assert.equal(captured.queries[0].allWorkspaces, false);
});

test('a non-admin cannot escape their workspace by asking for a platform scope', async () => {
  const { call, captured } = controller({ id: 9, username: 'analyst', role: 'analyst', workspaceId: 4, permissions: ['audit:view'] });
  await call('platform', '7');
  assert.equal(captured.queries[0].workspaceId, 4);
});

test('the user dossier asks the trail for that account in the caller department', async () => {
  const captured: {
    queries: Array<{ actorUserId?: number; workspaceId?: number | null; from?: string; to?: string }>;
    countRanges: Array<{ from?: string; to?: string } | undefined>;
  } = { queries: [], countRanges: [] };
  const instance = new AuditController(
    { record: async () => undefined, list: async () => ({ entries: [], nextBefore: null }) } as never,
    { list: async () => [] } as never,
    { list: async () => ({ entries: [], nextBefore: null }), countByActor: async () => 3 } as never,
    {
      list: async (query: { actorUserId?: number; workspaceId?: number | null; from?: string; to?: string }) => {
        captured.queries.push(query);
        return { entries: [], nextBefore: null };
      },
      countByActor: async (
        _workspaceId: number | null,
        _actorUserId: number,
        _allWorkspaces = false,
        range?: { from?: string; to?: string },
      ) => {
        captured.countRanges.push(range);
        return { actions: 0, failures: 0, reads: 3, lastAt: null };
      },
    } as never,
  );
  const pack = await instance.userDossier(
    { user: { id: 1, username: 'master', role: 'admin', workspaceId: null, permissions: ['*'] } } as never,
    9,
    '4',
    undefined,
    undefined,
    undefined,
    undefined,
    '2026-11-01T00:00:00.000Z',
    '2026-11-08T23:59:59.000Z',
  );
  assert.equal(captured.queries[0].actorUserId, 9);
  assert.equal(captured.queries[0].workspaceId, 4);
  assert.equal(captured.queries[0].from, '2026-11-01T00:00:00.000Z');
  assert.equal(captured.queries[0].to, '2026-11-08T23:59:59.000Z');
  assert.equal(captured.countRanges[0]?.from, '2026-11-01T00:00:00.000Z');
  assert.equal(pack.subject.kind, 'user');
  assert.equal(pack.period?.from, '2026-11-01T00:00:00.000Z');
  assert.equal(pack.counts.reads, 3);
});
