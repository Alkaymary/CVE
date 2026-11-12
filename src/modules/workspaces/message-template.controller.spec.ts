import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MessageTemplateController } from './message-template.controller';

interface Membership {
  role: string;
  permissions: string[];
  expiresAt: Date | null;
}

function controllerWith(options: {
  membership?: Membership | null;
  workspace?: { id: number; name: string; slug: string } | null;
}) {
  const writes: Record<string, unknown>[] = [];
  const audits: Record<string, unknown>[] = [];
  const smtpView = {
    workspaceId: 1,
    configured: true,
    source: 'platform' as const,
    enabled: false,
    host: null,
    port: 587,
    secure: false,
    username: null,
    hasPassword: false,
    fromAddress: null,
    subjectTemplate: '[CVEM] {{title}}',
    htmlTemplate: null,
    updatedAt: null,
    updatedBy: null,
  };
  const controller = new MessageTemplateController(
    {
      view: async () => smtpView,
      update: async (id: number, patch: unknown) => { writes.push({ channel: 'email', id, patch }); return smtpView; },
    } as never,
    {
      view: async () => ({ textTemplate: null, updatedAt: null, updatedBy: null }),
      save: async (id: number, patch: unknown) => { writes.push({ channel: 'telegram', id, patch }); return {}; },
    } as never,
    { record: async (entry: unknown) => { audits.push(entry as Record<string, unknown>); } } as never,
    { findOne: async () => options.membership ?? null } as never,
    { findOne: async () => (options.workspace === undefined ? { id: 2, name: 'Dept', slug: 'ws-2' } : options.workspace) } as never,
  );
  return { controller, writes, audits };
}

const manager: Membership = { role: 'manager', permissions: [], expiresAt: null };

test('a member of another department cannot read its message template', async () => {
  const { controller } = controllerWith({ membership: null });
  await assert.rejects(
    controller.view(2, { user: { id: 9, role: 'viewer', workspaceId: 1 } }),
    /outside your membership/,
  );
});

test('an expired membership cannot read its message template', async () => {
  const { controller } = controllerWith({
    membership: { role: 'manager', permissions: [], expiresAt: new Date(Date.now() - 60_000) },
  });
  await assert.rejects(
    controller.view(2, { user: { id: 9, role: 'manager', workspaceId: 2 } }),
    /outside your membership/,
  );
});

test('a viewer membership cannot reword the department messages', async () => {
  const { controller, writes } = controllerWith({
    membership: { role: 'viewer', permissions: ['settings:view'], expiresAt: null },
  });
  await assert.rejects(
    controller.save(2, { subjectTemplate: 'hijacked' }, { user: { id: 9, role: 'viewer', workspaceId: 2 } }),
    /department administrator/,
  );
  assert.equal(writes.length, 0);
});

test('a department manager writes the wording of its own department', async () => {
  const { controller, writes, audits } = controllerWith({ membership: manager });
  const view = await controller.save(
    2,
    { subjectTemplate: 'ACME: {{title}}', telegramTemplate: '*{{title}}*' },
    { user: { id: 9, role: 'manager', workspaceId: 2, username: 'dept-admin' } },
  );
  assert.equal(writes.length, 2);
  assert.deepEqual(writes[0], { channel: 'email', id: 2, patch: { subjectTemplate: 'ACME: {{title}}' } });
  assert.deepEqual(writes[1], { channel: 'telegram', id: 2, patch: { textTemplate: '*{{title}}*' } });
  assert.equal(audits.length, 1);
  assert.equal(audits[0].action, 'workspace.template.update');
  assert.equal(view.workspace.id, 2);
});

test('a platform administrator reaches every department', async () => {
  const { controller } = controllerWith({ membership: null });
  const view = await controller.view(2, { user: { id: 1, role: 'admin', workspaceId: null } });
  assert.equal(view.email.subjectTemplate, '[CVEM] {{title}}');
});

test('a missing department is a 404, not a 403', async () => {
  const { controller } = controllerWith({ membership: null, workspace: null });
  await assert.rejects(
    controller.view(2, { user: { id: 1, role: 'admin', workspaceId: null } }),
    /not found/,
  );
});
